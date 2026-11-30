import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL manquant : lancez `pnpm test:db`");

const db = new Client({ connectionString: url });

async function asUser<T>(userId: string | null, fn: (c: Client) => Promise<T>): Promise<T> {
  await db.query("begin");
  try {
    await db.query(`set local role ${userId ? "authenticated" : "anon"}`);
    await db.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? ""]);
    const result = await fn(db);
    await db.query("commit");
    return result;
  } catch (e) {
    await db.query("rollback");
    throw e;
  }
}

async function createUser(email: string, name: string): Promise<string> {
  const { rows } = await db.query(
    "insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id",
    [email, { display_name: name }],
  );
  return rows[0].id;
}

let alice: string;
let bruno: string;
let intrus: string;

beforeAll(async () => {
  await db.connect();
  await db.query(readFileSync(join(__dirname, "supabase-stub.sql"), "utf8"));
  const dir = join(__dirname, "../../supabase/migrations");
  for (const f of readdirSync(dir).sort()) {
    await db.query(readFileSync(join(dir, f), "utf8"));
  }
  alice = await createUser("alice@example.com", "Alice");
  bruno = await createUser("bruno@example.com", "Bruno");
  intrus = await createUser("intrus@example.com", "Intrus");
});

afterAll(async () => {
  await db.end();
});

describe("comptes", () => {
  it("le premier compte est admin, le deuxième associé, le troisième inactif", async () => {
    const { rows } = await db.query(
      "select display_name, role, active from public.profiles order by created_at, display_name",
    );
    const byName = Object.fromEntries(rows.map((r) => [r.display_name, r]));
    expect(byName.Alice).toMatchObject({ role: "admin", active: true });
    expect(byName.Bruno).toMatchObject({ role: "associe", active: true });
    expect(byName.Intrus).toMatchObject({ active: false });
  });

  it("un associé ne peut pas se promouvoir administrateur", async () => {
    await expect(
      asUser(bruno, (c) => c.query("update public.profiles set role = 'admin' where id = $1", [bruno])),
    ).rejects.toThrow(/administrateur/);
  });

  it("un associé peut changer son nom", async () => {
    const r = await asUser(bruno, (c) =>
      c.query("update public.profiles set display_name = 'Bruno D.' where id = $1", [bruno]),
    );
    expect(r.rowCount).toBe(1);
  });

  it("un associé ne peut pas modifier le profil de l'autre", async () => {
    const r = await asUser(bruno, (c) =>
      c.query("update public.profiles set display_name = 'Piraté' where id = $1", [alice]),
    );
    expect(r.rowCount).toBe(0);
  });

  it("l'admin peut ajuster les parts", async () => {
    const r = await asUser(alice, (c) =>
      c.query("update public.profiles set share_bp = 6000 where id = $1", [alice]),
    );
    expect(r.rowCount).toBe(1);
  });
});

describe("accès aux données", () => {
  let productId: string;

  it("un membre crée un produit visible par l'autre", async () => {
    const { rows } = await asUser(alice, (c) =>
      c.query("insert into public.products (title, category) values ('Lampe en lin', 'Décoration') returning id, created_by"),
    );
    productId = rows[0].id;
    expect(rows[0].created_by).toBe(alice);
    const seen = await asUser(bruno, (c) => c.query("select title from public.products where id = $1", [productId]));
    expect(seen.rows[0].title).toBe("Lampe en lin");
  });

  it("le créateur ne peut pas être falsifié", async () => {
    const { rows } = await asUser(bruno, (c) =>
      c.query("insert into public.products (title, created_by) values ('Test', $1) returning created_by", [alice]),
    );
    expect(rows[0].created_by).toBe(bruno);
  });

  it("un compte inactif ne voit rien et ne peut rien écrire", async () => {
    const seen = await asUser(intrus, (c) => c.query("select * from public.products"));
    expect(seen.rowCount).toBe(0);
    await expect(
      asUser(intrus, (c) => c.query("insert into public.products (title) values ('x')")),
    ).rejects.toThrow(/row-level security/);
  });

  it("un visiteur non connecté n'a aucun droit", async () => {
    await expect(asUser(null, (c) => c.query("select * from public.products"))).rejects.toThrow(
      /permission denied/,
    );
  });

  it("un associé ne supprime pas le produit créé par l'autre, l'admin si", async () => {
    const r1 = await asUser(bruno, (c) => c.query("delete from public.products where id = $1", [productId]));
    expect(r1.rowCount).toBe(0);
    const r2 = await asUser(alice, (c) => c.query("delete from public.products where id = $1", [productId]));
    expect(r2.rowCount).toBe(1);
  });

  it("la recherche plein texte trouve les mots en français", async () => {
    await asUser(alice, (c) =>
      c.query("insert into public.products (title, description) values ('Organisateur de bureau', 'Rangements en bambou pour stylos')"),
    );
    const r = await asUser(bruno, (c) =>
      c.query("select title from public.products where search @@ websearch_to_tsquery('french', 'rangement bambou')"),
    );
    expect(r.rows.map((x) => x.title)).toContain("Organisateur de bureau");
  });
});

describe("réglages", () => {
  it("seul l'admin modifie les réglages", async () => {
    const r1 = await asUser(bruno, (c) => c.query("update public.workspace_settings set social_rate_bp = 0"));
    expect(r1.rowCount).toBe(0);
    const r2 = await asUser(alice, (c) => c.query("update public.workspace_settings set social_rate_bp = 1230"));
    expect(r2.rowCount).toBe(1);
  });

  it("refuse des objectifs de marge incohérents", async () => {
    await expect(
      asUser(alice, (c) => c.query("update public.workspace_settings set target_margin_competitif_bp = 9000")),
    ).rejects.toThrow(/check constraint/);
  });
});

describe("dépenses", () => {
  it("enregistre une dépense par associé et calcule les totaux", async () => {
    await asUser(alice, (c) =>
      c.query("insert into public.expenses (amount_cents, category, description, paid_by) values (2500, 'achat_marchandise', 'Lot de lampes', $1)", [alice]),
    );
    await asUser(bruno, (c) =>
      c.query("insert into public.expenses (amount_cents, category, description, paid_by) values (1200, 'emballage', 'Cartons', $1)", [bruno]),
    );
    const { rows } = await asUser(bruno, (c) =>
      c.query("select display_name, total_cents::int as total from public.expense_totals_by_member order by display_name"),
    );
    expect(rows.map((r) => r.total)).toEqual([2500, 1200]);
  });

  it("refuse un montant nul ou négatif", async () => {
    await expect(
      asUser(alice, (c) =>
        c.query("insert into public.expenses (amount_cents, category, description, paid_by) values (0, 'autre', 'x', $1)", [alice]),
      ),
    ).rejects.toThrow(/check constraint/);
  });

  it("refuse d'attribuer une dépense à un compte inactif", async () => {
    await expect(
      asUser(alice, (c) =>
        c.query("insert into public.expenses (amount_cents, category, description, paid_by) values (100, 'autre', 'x', $1)", [intrus]),
      ),
    ).rejects.toThrow(/associé actif/);
  });
});

describe("offres fournisseur", () => {
  it("une seule offre retenue par produit", async () => {
    const { rows } = await asUser(alice, (c) => c.query("insert into public.products (title) values ('Mug') returning id"));
    const pid = rows[0].id;
    await asUser(alice, (c) =>
      c.query("insert into public.supplier_offers (product_id, unit_price_cents, is_selected) values ($1, 300, true)", [pid]),
    );
    await expect(
      asUser(alice, (c) =>
        c.query("insert into public.supplier_offers (product_id, unit_price_cents, is_selected) values ($1, 280, true)", [pid]),
      ),
    ).rejects.toThrow(/duplicate key/);
  });

  it("refuse une URL qui n'est pas http(s)", async () => {
    const { rows } = await asUser(alice, (c) => c.query("insert into public.products (title) values ('Cadre') returning id"));
    await expect(
      asUser(alice, (c) =>
        c.query("insert into public.supplier_offers (product_id, unit_price_cents, url) values ($1, 300, 'javascript:alert(1)')", [rows[0].id]),
      ),
    ).rejects.toThrow(/check constraint/);
  });
});

describe("journal d'audit", () => {
  it("enregistre l'auteur de chaque modification", async () => {
    const { rows } = await asUser(bruno, (c) =>
      c.query("select actor, action from public.audit_log where table_name = 'expenses' order by id"),
    );
    expect(rows).toEqual([
      { actor: alice, action: "INSERT" },
      { actor: bruno, action: "INSERT" },
    ]);
  });

  it("ne peut être ni modifié ni effacé", async () => {
    await expect(asUser(alice, (c) => c.query("delete from public.audit_log"))).rejects.toThrow(/permission denied/);
    await expect(asUser(alice, (c) => c.query("update public.audit_log set actor = null"))).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      asUser(alice, (c) => c.query("insert into public.audit_log (table_name, action) values ('x', 'INSERT')")),
    ).rejects.toThrow(/permission denied/);
  });
});
