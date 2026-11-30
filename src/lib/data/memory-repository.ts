/**
 * Dépôt en mémoire, réservé aux tests automatisés (NEXT_PUBLIC_DATA_BACKEND=memoire).
 * Il reproduit les règles d'autorisation de la base pour que les tests d'interface
 * vérifient le même comportement. L'interface affiche un bandeau « mode test ».
 */
import type {
  AuditEntry,
  Channel,
  Expense,
  Member,
  Product,
  ProductQuery,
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

export const MEMORY_ACCOUNTS = [
  { email: "associe1@resellos.test", password: "motdepasse-test", id: "00000000-0000-4000-8000-000000000001", name: "Associé test 1", role: "admin" as const },
  { email: "associe2@resellos.test", password: "motdepasse-test", id: "00000000-0000-4000-8000-000000000002", name: "Associé test 2", role: "associe" as const },
];
export const MEMORY_SESSION_COOKIE = "resellos-memoire-session";
const STORAGE_KEY = "resellos-memoire-v1";

interface State {
  members: Member[];
  settings: WorkspaceSettings;
  channels: Channel[];
  suppliers: Supplier[];
  products: Product[];
  offers: SupplierOffer[];
  expenses: Expense[];
  runs: ResearchRun[];
  radar: RadarItem[];
  assets: StudioAsset[];
  audit: AuditEntry[];
}

function now() {
  return new Date().toISOString();
}

function initialState(): State {
  const t = now();
  return {
    members: MEMORY_ACCOUNTS.map((a) => ({
      id: a.id,
      display_name: a.name,
      role: a.role,
      share_bp: 5000,
      active: true,
      created_at: t,
    })),
    settings: {
      vat_regime: "franchise",
      vat_rate_bp: 2000,
      social_rate_bp: 1230,
      default_customs_duty_cents: 300,
      default_packaging_cents: 50,
      default_return_rate_bp: 500,
      default_return_cost_cents: 600,
      target_margin_competitif_bp: 1500,
      target_margin_standard_bp: 3000,
      target_margin_superieur_bp: 4500,
      commercial_budget_cents: 10000,
      updated_at: t,
    },
    channels: [
      {
        id: "00000000-0000-4000-8000-0000000000c1",
        name: "Vinted Pro",
        fee_bp: 0,
        fee_fixed_cents: 0,
        buyer_pays_shipping: true,
        authentic_photos_required: true,
        fees_verified: false,
        notes: "Frais non publiés dans le guide Pro : à renseigner après inscription.",
        active: true,
        created_at: t,
      },
    ],
    suppliers: [],
    products: [],
    offers: [],
    expenses: [],
    runs: [],
    radar: [],
    assets: [],
    audit: [],
  };
}

function uuid() {
  return crypto.randomUUID();
}

const TABLE_OF: Record<keyof Omit<State, "audit" | "settings">, TableName> = {
  members: "profiles",
  channels: "channels",
  suppliers: "suppliers",
  products: "products",
  offers: "supplier_offers",
  expenses: "expenses",
  runs: "research_runs",
  radar: "radar_items",
  assets: "studio_assets",
};

export class MemoryRepository implements Repository {
  readonly mode = "memoire" as const;
  private state: State;
  private listeners = new Map<TableName, Set<() => void>>();
  private userId: string | null = null;

  constructor() {
    this.state = this.load();
    if (typeof window !== "undefined") {
      this.userId = window.localStorage.getItem(MEMORY_SESSION_COOKIE);
    }
  }

  private load(): State {
    if (typeof window === "undefined") return initialState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? { ...initialState(), ...(JSON.parse(raw) as Partial<State>) } : initialState();
    } catch {
      return initialState();
    }
  }

  private save() {
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  private emit(table: TableName) {
    this.save();
    this.listeners.get(table)?.forEach((cb) => cb());
    if (table !== "audit_log") this.listeners.get("audit_log")?.forEach((cb) => cb());
  }

  private me(): Member {
    const m = this.state.members.find((x) => x.id === this.userId && x.active);
    if (!m) throw new Error("Action non autorisée pour votre compte.");
    return m;
  }

  private audit(table: TableName, rowId: string, action: AuditEntry["action"], before: unknown, after: unknown) {
    this.state.audit.unshift({
      id: this.state.audit.length + 1,
      at: now(),
      actor: this.userId,
      table_name: table,
      row_id: rowId,
      action,
      before: (before as Record<string, unknown>) ?? null,
      after: (after as Record<string, unknown>) ?? null,
    });
  }

  private insert<K extends keyof typeof TABLE_OF>(key: K, row: State[K][number]) {
    (this.state[key] as unknown[]).push(row);
    this.audit(TABLE_OF[key], (row as { id: string }).id, "INSERT", null, row);
    this.emit(TABLE_OF[key]);
    return structuredClone(row);
  }

  private update<K extends keyof typeof TABLE_OF>(key: K, id: string, patch: object, touch = false) {
    const list = this.state[key] as { id: string }[];
    const i = list.findIndex((r) => r.id === id);
    if (i < 0) throw new Error("Élément introuvable");
    const before = structuredClone(list[i]);
    list[i] = { ...list[i], ...patch, ...(touch ? { updated_at: now() } : {}) };
    this.audit(TABLE_OF[key], id, "UPDATE", before, list[i]);
    this.emit(TABLE_OF[key]);
    return structuredClone(list[i]) as State[K][number];
  }

  private remove<K extends keyof typeof TABLE_OF>(key: K, id: string) {
    const me = this.me();
    const list = this.state[key] as { id: string; created_by?: string | null }[];
    const row = list.find((r) => r.id === id);
    if (!row) throw new Error("Élément introuvable");
    if (me.role !== "admin" && row.created_by !== me.id) {
      throw new Error("Suppression refusée : seul l'auteur ou un administrateur peut supprimer.");
    }
    (this.state[key] as unknown[]) = list.filter((r) => r.id !== id);
    this.audit(TABLE_OF[key], id, "DELETE", row, null);
    this.emit(TABLE_OF[key]);
  }

  async signIn(email: string, password: string) {
    const acc = MEMORY_ACCOUNTS.find((a) => a.email === email.trim().toLowerCase() && a.password === password);
    if (!acc) throw new Error("Adresse e-mail ou mot de passe incorrect.");
    this.userId = acc.id;
    window.localStorage.setItem(MEMORY_SESSION_COOKIE, acc.id);
    document.cookie = `${MEMORY_SESSION_COOKIE}=${acc.id}; path=/; samesite=lax`;
  }
  async signOut() {
    this.userId = null;
    window.localStorage.removeItem(MEMORY_SESSION_COOKIE);
    document.cookie = `${MEMORY_SESSION_COOKIE}=; path=/; max-age=0`;
  }
  async currentUserId() {
    return this.userId;
  }

  async listMembers() {
    this.me();
    return structuredClone(this.state.members);
  }
  async updateMember(id: string, patch: Partial<Member>) {
    const me = this.me();
    if (me.id !== id && me.role !== "admin") throw new Error("Action non autorisée pour votre compte.");
    if (me.role !== "admin" && ("role" in patch || "share_bp" in patch || "active" in patch)) {
      throw new Error("Seul un administrateur peut modifier les rôles, les parts et les accès");
    }
    return this.update("members", id, patch);
  }

  async getSettings() {
    this.me();
    return structuredClone(this.state.settings);
  }
  async updateSettings(patch: Partial<WorkspaceSettings>) {
    if (this.me().role !== "admin") throw new Error("Action non autorisée pour votre compte.");
    const next = { ...this.state.settings, ...patch, updated_at: now() };
    if (
      next.target_margin_competitif_bp > next.target_margin_standard_bp ||
      next.target_margin_standard_bp > next.target_margin_superieur_bp
    ) {
      throw new Error("Valeur refusée par les règles de validation.");
    }
    this.audit("workspace_settings", "1", "UPDATE", this.state.settings, next);
    this.state.settings = next;
    this.emit("workspace_settings");
    return structuredClone(next);
  }

  async listChannels() {
    this.me();
    return structuredClone(this.state.channels).sort((a, b) => a.name.localeCompare(b.name));
  }
  async createChannel(input: Partial<Channel>) {
    this.me();
    if (this.state.channels.some((c) => c.name === input.name)) throw new Error("Cet élément existe déjà.");
    return this.insert("channels", {
      id: uuid(),
      name: "",
      fee_bp: 0,
      fee_fixed_cents: 0,
      buyer_pays_shipping: true,
      authentic_photos_required: true,
      fees_verified: false,
      notes: null,
      active: true,
      ...input,
      created_at: now(),
    } as Channel);
  }
  async updateChannel(id: string, patch: Partial<Channel>) {
    this.me();
    return this.update("channels", id, patch);
  }
  async deleteChannel(id: string) {
    if (this.me().role !== "admin") throw new Error("Action non autorisée pour votre compte.");
    this.remove("channels", id);
  }

  async listSuppliers() {
    this.me();
    return structuredClone(this.state.suppliers).sort((a, b) => a.name.localeCompare(b.name));
  }
  async createSupplier(input: Partial<Supplier>) {
    const me = this.me();
    const t = now();
    return this.insert("suppliers", { ...(input as Supplier), id: uuid(), created_by: me.id, created_at: t, updated_at: t });
  }
  async updateSupplier(id: string, patch: Partial<Supplier>) {
    this.me();
    return this.update("suppliers", id, patch, true);
  }
  async deleteSupplier(id: string) {
    this.remove("suppliers", id);
  }

  async listProducts(query: ProductQuery = {}) {
    this.me();
    let list = structuredClone(this.state.products);
    if (query.status === "actifs") list = list.filter((p) => p.status !== "archive");
    else if (query.status) list = list.filter((p) => p.status === query.status);
    const s = query.search?.trim().toLowerCase();
    if (s) {
      const words = s.split(/\s+/);
      list = list.filter((p) => {
        const hay = [p.title, p.description, p.brand, p.category].join(" ").toLowerCase();
        return words.every((w) => hay.includes(w));
      });
    }
    return list.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }
  async getProduct(id: string) {
    this.me();
    const p = this.state.products.find((x) => x.id === id);
    return p ? structuredClone(p) : null;
  }
  async createProduct(input: Partial<Product>) {
    const me = this.me();
    const t = now();
    return this.insert("products", {
      description: null,
      category: null,
      status: "idee",
      brand: null,
      dimensions: null,
      weight_g: null,
      included_accessories: [],
      verified_features: [],
      market_prices_cents: [],
      market_prices_note: null,
      target_channel_id: null,
      target_price_cents: null,
      notes: null,
      ...(input as Partial<Product>),
      id: uuid(),
      created_by: me.id,
      created_at: t,
      updated_at: t,
    } as Product);
  }
  async updateProduct(id: string, patch: Partial<Product>) {
    this.me();
    return this.update("products", id, patch, true);
  }
  async deleteProduct(id: string) {
    this.remove("products", id);
    this.state.offers = this.state.offers.filter((o) => o.product_id !== id);
    this.emit("supplier_offers");
  }

  async listOffers(productId?: string) {
    this.me();
    return structuredClone(this.state.offers.filter((o) => !productId || o.product_id === productId)).sort((a, b) =>
      b.observed_at.localeCompare(a.observed_at),
    );
  }
  async createOffer(input: Partial<SupplierOffer>) {
    const me = this.me();
    if (input.url && !/^https?:\/\//i.test(input.url)) throw new Error("Valeur refusée par les règles de validation.");
    const t = now();
    return this.insert("offers", {
      supplier_id: null,
      url: null,
      quantity: 1,
      inbound_shipping_cents: 0,
      customs_duty_cents: 0,
      other_costs_cents: 0,
      origin: "manuel",
      is_selected: false,
      notes: null,
      ...(input as Partial<SupplierOffer>),
      id: uuid(),
      observed_at: t,
      created_by: me.id,
      created_at: t,
    } as SupplierOffer);
  }
  async updateOffer(id: string, patch: Partial<SupplierOffer>) {
    this.me();
    return this.update("offers", id, patch);
  }
  async deleteOffer(id: string) {
    this.remove("offers", id);
  }
  async selectOffer(productId: string, offerId: string | null) {
    this.me();
    for (const o of this.state.offers.filter((x) => x.product_id === productId)) {
      o.is_selected = o.id === offerId;
    }
    this.emit("supplier_offers");
  }

  async listExpenses() {
    this.me();
    return structuredClone(this.state.expenses).sort(
      (a, b) => b.spent_on.localeCompare(a.spent_on) || b.created_at.localeCompare(a.created_at),
    );
  }
  async createExpense(input: Partial<Expense>) {
    const me = this.me();
    if (!input.amount_cents || input.amount_cents <= 0) throw new Error("Valeur refusée par les règles de validation.");
    if (!this.state.members.some((m) => m.id === input.paid_by && m.active)) {
      throw new Error("Le payeur doit être un associé actif");
    }
    return this.insert("expenses", {
      product_id: null,
      supplier_id: null,
      ...(input as Partial<Expense>),
      id: uuid(),
      created_by: me.id,
      created_at: now(),
    } as Expense);
  }
  async updateExpense(id: string, patch: Partial<Expense>) {
    this.me();
    return this.update("expenses", id, patch);
  }
  async deleteExpense(id: string) {
    this.remove("expenses", id);
  }

  async listAudit(limit: number) {
    this.me();
    return structuredClone(this.state.audit.slice(0, limit));
  }

  async listResearchRuns() {
    this.me();
    return structuredClone(this.state.runs).sort((a, b) => b.started_at.localeCompare(a.started_at));
  }

  async importResearchBatch(batch: ResearchBatch) {
    const me = this.me();
    if (this.state.runs.some((r) => r.ref === batch.run.ref)) return 0;
    const supplierIds = new Map<string, string>();
    for (const { ref, ...sup } of batch.suppliers ?? []) {
      const found = this.state.suppliers.find((x) => x.name.toLowerCase() === sup.name.toLowerCase());
      supplierIds.set(ref, found?.id ?? (await this.createSupplier(sup)).id);
    }
    const run = this.insert("runs", { ...batch.run, id: uuid(), created_by: me.id, created_at: now() });
    for (const { supplier_ref, ...it } of batch.items) {
      const t = now();
      this.insert("radar", {
        ...it,
        run_id: run.id,
        supplier_id: supplier_ref ? (supplierIds.get(supplier_ref) ?? null) : null,
        product_id: null,
        decision: "a_etudier",
        id: uuid(),
        created_by: me.id,
        created_at: t,
        updated_at: t,
      });
    }
    return batch.items.length;
  }

  async listRadarItems() {
    this.me();
    return structuredClone(this.state.radar).sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  async getRadarItem(id: string) {
    this.me();
    const r = this.state.radar.find((x) => x.id === id);
    return r ? structuredClone(r) : null;
  }
  async updateRadarItem(id: string, patch: Partial<RadarItemInput>) {
    this.me();
    return this.update("radar", id, patch, true);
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

  /** Les images restent en mémoire (non persistées) : ce dépôt ne sert qu'aux tests. */
  private blobs = new Map<string, string>();

  async listStudioAssets(radarItemId: string) {
    this.me();
    return structuredClone(this.state.assets.filter((a) => a.radar_item_id === radarItemId && this.blobs.has(a.storage_path)))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  async uploadStudioAsset(input: Omit<StudioAssetInput, "storage_path">, blob: Blob) {
    const me = this.me();
    const path = `${input.radar_item_id ?? input.product_id}/${input.kind}-${input.slot ?? "ref"}-${uuid()}`;
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
    this.blobs.set(path, dataUrl);
    return this.insert("assets", { ...input, storage_path: path, id: uuid(), created_by: me.id, created_at: now() });
  }
  async updateStudioAsset(id: string, patch: Partial<Pick<StudioAsset, "kept" | "note">>) {
    this.me();
    return this.update("assets", id, patch);
  }
  async deleteStudioAsset(id: string) {
    const row = this.state.assets.find((a) => a.id === id);
    this.remove("assets", id);
    if (row) this.blobs.delete(row.storage_path);
  }
  async studioAssetUrl(asset: StudioAsset) {
    const url = this.blobs.get(asset.storage_path);
    if (!url) throw new Error("Image introuvable");
    return url;
  }

  subscribe(table: TableName, onChange: () => void) {
    if (!this.listeners.has(table)) this.listeners.set(table, new Set());
    this.listeners.get(table)!.add(onChange);
    return () => {
      this.listeners.get(table)?.delete(onChange);
    };
  }
}
