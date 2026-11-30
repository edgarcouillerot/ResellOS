import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import type {
  AuditEntry,
  Channel,
  Expense,
  Member,
  Product,
  RadarItem,
  RadarItemInput,
  Repository,
  ResearchBatch,
  ResearchRun,
  StudioAsset,
  StudioAssetInput,
  Supplier,
  SupplierOffer,
  TableName,
  WorkspaceSettings,
} from "./types";
import { radarToProduct } from "./radar";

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

  async listResearchRuns() {
    return unwrap(
      await this.db.from("research_runs").select("*").order("started_at", { ascending: false }),
    ) as ResearchRun[];
  }

  async importResearchBatch(batch: ResearchBatch) {
    const existing = await this.db.from("research_runs").select("id").eq("ref", batch.run.ref).maybeSingle();
    check(existing);
    if (existing.data) return 0;

    // Fournisseurs : réutilise un fournisseur existant de même nom
    const supplierIds = new Map<string, string>();
    for (const { ref, ...sup } of batch.suppliers ?? []) {
      const found = await this.db.from("suppliers").select("id").ilike("name", sup.name).maybeSingle();
      check(found);
      const id = found.data?.id ?? (unwrap(await this.db.from("suppliers").insert(sup).select("id").single()) as { id: string }).id;
      supplierIds.set(ref, id);
    }

    const run = unwrap(await this.db.from("research_runs").insert(batch.run).select("id").single()) as { id: string };
    const rows = batch.items.map(({ supplier_ref, ...rest }) => ({
      ...rest,
      run_id: run.id,
      supplier_id: supplier_ref ? (supplierIds.get(supplier_ref) ?? null) : null,
    }));
    if (rows.length) check(await this.db.from("radar_items").insert(rows));
    return rows.length;
  }

  async listRadarItems() {
    return unwrap(await this.db.from("radar_items").select("*").order("created_at", { ascending: false })) as RadarItem[];
  }
  async getRadarItem(id: string) {
    const res = await this.db.from("radar_items").select("*").eq("id", id).maybeSingle();
    check(res);
    return (res.data as RadarItem | null) ?? null;
  }
  async updateRadarItem(id: string, patch: Partial<RadarItemInput>) {
    return unwrap(await this.db.from("radar_items").update(patch).eq("id", id).select().single()) as RadarItem;
  }
  async promoteRadarItem(id: string) {
    const item = await this.getRadarItem(id);
    if (!item) throw new Error("Fiche introuvable");
    if (item.product_id) {
      const p = await this.getProduct(item.product_id);
      if (p) return p;
    }
    const draft = radarToProduct(item);
    const product = await this.createProduct(draft.product);
    if (draft.offer) {
      const offer = await this.createOffer({ ...draft.offer, product_id: product.id });
      await this.selectOffer(product.id, offer.id);
    }
    await this.updateRadarItem(id, { product_id: product.id, decision: "retenu" });
    return product;
  }

  async listStudioAssets(radarItemId: string) {
    return unwrap(
      await this.db.from("studio_assets").select("*").eq("radar_item_id", radarItemId).order("created_at", { ascending: false }),
    ) as StudioAsset[];
  }
  async uploadStudioAsset(input: Omit<StudioAssetInput, "storage_path">, blob: Blob) {
    const ext = blob.type === "image/jpeg" ? "jpg" : blob.type === "image/webp" ? "webp" : "png";
    const owner = input.radar_item_id ?? input.product_id ?? "divers";
    const path = `${owner}/${input.kind}-${input.slot ?? "ref"}-${Date.now()}.${ext}`;
    const up = await this.db.storage.from("studio").upload(path, blob, { contentType: blob.type, upsert: false });
    if (up.error) throw toFriendlyError(up.error);
    return unwrap(
      await this.db.from("studio_assets").insert({ ...input, storage_path: path }).select().single(),
    ) as StudioAsset;
  }
  async updateStudioAsset(id: string, patch: Partial<Pick<StudioAsset, "kept" | "note">>) {
    return unwrap(await this.db.from("studio_assets").update(patch).eq("id", id).select().single()) as StudioAsset;
  }
  async deleteStudioAsset(id: string) {
    const row = unwrap(await this.db.from("studio_assets").select("storage_path").eq("id", id).single()) as {
      storage_path: string;
    };
    const res = await this.db.from("studio_assets").delete().eq("id", id).select("id");
    check(res);
    if (!res.data?.length) throw new Error("Suppression refusée : seul l'auteur ou un administrateur peut supprimer.");
    await this.db.storage.from("studio").remove([row.storage_path]);
  }
  async studioAssetUrl(asset: StudioAsset) {
    const res = await this.db.storage.from("studio").createSignedUrl(asset.storage_path, 3600);
    if (res.error) throw toFriendlyError(res.error);
    return res.data.signedUrl;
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
