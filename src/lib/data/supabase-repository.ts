import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import type {
  AuditEntry,
  Channel,
  Expense,
  Member,
  Product,
  Repository,
  Supplier,
  SupplierOffer,
  TableName,
  WorkspaceSettings,
} from "./types";

/** Traduit les erreurs Postgres/Supabase en messages compréhensibles. */
export function toFriendlyError(error: PostgrestError | { message: string; code?: string }): Error {
  const code = "code" in error ? error.code : undefined;
  const msg = error.message ?? "";
  if (code === "42501" || /row-level security|permission denied/i.test(msg)) {
    return new Error(msg.includes("administrateur") ? msg : "Action non autorisée pour votre compte.");
  }
  if (code === "23505") return new Error("Cet élément existe déjà.");
  if (code === "23514") return new Error(msg.includes("associé") ? msg : "Valeur refusée par les règles de validation.");
  if (code === "23503") return new Error("Élément lié introuvable ou encore utilisé ailleurs.");
  if (/Invalid login credentials/i.test(msg)) return new Error("Adresse e-mail ou mot de passe incorrect.");
  if (/Failed to fetch|NetworkError/i.test(msg)) return new Error("Connexion au serveur impossible. Vérifiez votre réseau.");
  return new Error(msg || "Erreur inconnue");
}

function unwrap<T>(res: { data: T | null; error: PostgrestError | null }): T {
  if (res.error) throw toFriendlyError(res.error);
  if (res.data === null) throw new Error("Élément introuvable");
  return res.data;
}

function check(res: { error: PostgrestError | null }) {
  if (res.error) throw toFriendlyError(res.error);
}

const PRODUCT_COLUMNS =
  "id,title,description,category,status,brand,dimensions,weight_g,included_accessories,verified_features,market_prices_cents,market_prices_note,target_channel_id,target_price_cents,notes,created_by,created_at,updated_at";

export class SupabaseRepository implements Repository {
  readonly mode = "supabase" as const;
  constructor(private readonly db: SupabaseClient) {}

  async signIn(email: string, password: string) {
    const { error } = await this.db.auth.signInWithPassword({ email, password });
    if (error) throw toFriendlyError(error);
  }
  async signOut() {
    const { error } = await this.db.auth.signOut();
    if (error) throw toFriendlyError(error);
  }
  async currentUserId() {
    const { data } = await this.db.auth.getUser();
    return data.user?.id ?? null;
  }

  async listMembers() {
    return unwrap(await this.db.from("profiles").select("*").order("created_at")) as Member[];
  }
  async updateMember(id: string, patch: Partial<Member>) {
    return unwrap(await this.db.from("profiles").update(patch).eq("id", id).select().single()) as Member;
  }

  async getSettings() {
    return unwrap(await this.db.from("workspace_settings").select("*").eq("id", 1).single()) as WorkspaceSettings;
  }
  async updateSettings(patch: Partial<WorkspaceSettings>) {
    return unwrap(
      await this.db.from("workspace_settings").update(patch).eq("id", 1).select().single(),
    ) as WorkspaceSettings;
  }

  async listChannels() {
    return unwrap(await this.db.from("channels").select("*").order("name")) as Channel[];
  }
  async createChannel(input: Partial<Channel>) {
    return unwrap(await this.db.from("channels").insert(input).select().single()) as Channel;
  }
  async updateChannel(id: string, patch: Partial<Channel>) {
    return unwrap(await this.db.from("channels").update(patch).eq("id", id).select().single()) as Channel;
  }
  async deleteChannel(id: string) {
    check(await this.db.from("channels").delete().eq("id", id));
  }

  async listSuppliers() {
    return unwrap(await this.db.from("suppliers").select("*").order("name")) as Supplier[];
  }
  async createSupplier(input: Partial<Supplier>) {
    return unwrap(await this.db.from("suppliers").insert(input).select().single()) as Supplier;
  }
  async updateSupplier(id: string, patch: Partial<Supplier>) {
    return unwrap(await this.db.from("suppliers").update(patch).eq("id", id).select().single()) as Supplier;
  }
  async deleteSupplier(id: string) {
    check(await this.db.from("suppliers").delete().eq("id", id));
  }

  async listProducts(query: { search?: string; status?: string } = {}) {
    let q = this.db.from("products").select(PRODUCT_COLUMNS).order("updated_at", { ascending: false });
    if (query.status === "actifs") q = q.neq("status", "archive");
    else if (query.status) q = q.eq("status", query.status);
    if (query.search?.trim()) {
      q = q.textSearch("search", query.search.trim(), { type: "websearch", config: "french" });
    }
    return unwrap(await q) as Product[];
  }
  async getProduct(id: string) {
    const res = await this.db.from("products").select(PRODUCT_COLUMNS).eq("id", id).maybeSingle();
    if (res.error) throw toFriendlyError(res.error);
    return res.data as Product | null;
  }
  async createProduct(input: Partial<Product>) {
    return unwrap(await this.db.from("products").insert(input).select(PRODUCT_COLUMNS).single()) as Product;
  }
  async updateProduct(id: string, patch: Partial<Product>) {
    return unwrap(
      await this.db.from("products").update(patch).eq("id", id).select(PRODUCT_COLUMNS).single(),
    ) as Product;
  }
  async deleteProduct(id: string) {
    const res = await this.db.from("products").delete().eq("id", id).select("id");
    check(res);
    if (!res.data?.length) throw new Error("Suppression refusée : seul l'auteur ou un administrateur peut supprimer.");
  }

  async listOffers(productId?: string) {
    let q = this.db.from("supplier_offers").select("*").order("observed_at", { ascending: false });
    if (productId) q = q.eq("product_id", productId);
    return unwrap(await q) as SupplierOffer[];
  }
  async createOffer(input: Partial<SupplierOffer>) {
    return unwrap(await this.db.from("supplier_offers").insert(input).select().single()) as SupplierOffer;
  }
  async updateOffer(id: string, patch: Partial<SupplierOffer>) {
    return unwrap(
      await this.db.from("supplier_offers").update(patch).eq("id", id).select().single(),
    ) as SupplierOffer;
  }
  async deleteOffer(id: string) {
    const res = await this.db.from("supplier_offers").delete().eq("id", id).select("id");
    check(res);
    if (!res.data?.length) throw new Error("Suppression refusée : seul l'auteur ou un administrateur peut supprimer.");
  }
  async selectOffer(productId: string, offerId: string | null) {
    check(
      await this.db.from("supplier_offers").update({ is_selected: false }).eq("product_id", productId).eq("is_selected", true),
    );
    if (offerId) check(await this.db.from("supplier_offers").update({ is_selected: true }).eq("id", offerId));
  }

  async listExpenses() {
    return unwrap(
      await this.db.from("expenses").select("*").order("spent_on", { ascending: false }).order("created_at", { ascending: false }),
    ) as Expense[];
  }
  async createExpense(input: Partial<Expense>) {
    return unwrap(await this.db.from("expenses").insert(input).select().single()) as Expense;
  }
  async updateExpense(id: string, patch: Partial<Expense>) {
    return unwrap(await this.db.from("expenses").update(patch).eq("id", id).select().single()) as Expense;
  }
  async deleteExpense(id: string) {
    const res = await this.db.from("expenses").delete().eq("id", id).select("id");
    check(res);
    if (!res.data?.length) throw new Error("Suppression refusée : seul l'auteur ou un administrateur peut supprimer.");
  }

  async listAudit(limit: number) {
    return unwrap(
      await this.db.from("audit_log").select("*").order("at", { ascending: false }).limit(limit),
    ) as AuditEntry[];
  }

  subscribe(table: TableName, onChange: () => void) {
    const channel = this.db
      .channel(`rt-${table}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table }, () => onChange())
      .subscribe();
    return () => {
      void this.db.removeChannel(channel);
    };
  }
}
