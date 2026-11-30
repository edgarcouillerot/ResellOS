/** Types du domaine, alignés sur le schéma Postgres (snake_case). */

export type MemberRole = "admin" | "associe";
export type VatRegime = "franchise" | "assujetti";
export type ProductStatus =
  | "idee"
  | "a_tester"
  | "commande"
  | "en_stock"
  | "en_vente"
  | "vendu"
  | "archive";
export type ExpenseCategory =
  | "achat_marchandise"
  | "echantillon"
  | "port"
  | "douane"
  | "emballage"
  | "frais_plateforme"
  | "materiel"
  | "logiciel"
  | "autre";
export type DataOrigin = "api" | "manuel" | "import";
export type SupplierIntegration = "aucune" | "api" | "csv";

export interface Member {
  id: string;
  display_name: string;
  role: MemberRole;
  share_bp: number;
  active: boolean;
  created_at: string;
}

export interface WorkspaceSettings {
  vat_regime: VatRegime;
  vat_rate_bp: number;
  social_rate_bp: number;
  default_customs_duty_cents: number;
  default_packaging_cents: number;
  default_return_rate_bp: number;
  default_return_cost_cents: number;
  target_margin_competitif_bp: number;
  target_margin_standard_bp: number;
  target_margin_superieur_bp: number;
  commercial_budget_cents: number;
  updated_at: string;
}

export interface Channel {
  id: string;
  name: string;
  fee_bp: number;
  fee_fixed_cents: number;
  buyer_pays_shipping: boolean;
  authentic_photos_required: boolean;
  fees_verified: boolean;
  notes: string | null;
  active: boolean;
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  website: string | null;
  country: string | null;
  delivery_days_min: number | null;
  delivery_days_max: number | null;
  min_order_qty: number | null;
  ships_to_customer: boolean;
  return_policy: string | null;
  integration: SupplierIntegration;
  reliability: number | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  status: ProductStatus;
  brand: string | null;
  dimensions: string | null;
  weight_g: number | null;
  included_accessories: string[];
  verified_features: string[];
  market_prices_cents: number[];
  market_prices_note: string | null;
  target_channel_id: string | null;
  target_price_cents: number | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupplierOffer {
  id: string;
  product_id: string;
  supplier_id: string | null;
  url: string | null;
  unit_price_cents: number;
  quantity: number;
  inbound_shipping_cents: number;
  customs_duty_cents: number;
  other_costs_cents: number;
  origin: DataOrigin;
  observed_at: string;
  is_selected: boolean;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  spent_on: string;
  amount_cents: number;
  category: ExpenseCategory;
  description: string;
  paid_by: string;
  product_id: string | null;
  supplier_id: string | null;
  created_by: string | null;
  created_at: string;
}

export interface AuditEntry {
  id: number;
  at: string;
  actor: string | null;
  table_name: string;
  row_id: string | null;
  action: "INSERT" | "UPDATE" | "DELETE";
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}

export type TableName =
  | "profiles"
  | "workspace_settings"
  | "channels"
  | "suppliers"
  | "products"
  | "supplier_offers"
  | "expenses"
  | "audit_log";

type Writable<T> = Omit<T, "id" | "created_at" | "updated_at" | "created_by">;
export type ProductInput = Writable<Product>;
export type SupplierInput = Writable<Supplier>;
export type SupplierOfferInput = Writable<SupplierOffer>;
export type ExpenseInput = Writable<Expense>;
export type ChannelInput = Writable<Channel>;
export type SettingsInput = Omit<WorkspaceSettings, "updated_at">;

export interface ProductQuery {
  search?: string;
  status?: ProductStatus | "actifs";
}

export interface Repository {
  readonly mode: "supabase" | "memoire";
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  currentUserId(): Promise<string | null>;

  listMembers(): Promise<Member[]>;
  updateMember(id: string, patch: Partial<Pick<Member, "display_name" | "role" | "share_bp" | "active">>): Promise<Member>;

  getSettings(): Promise<WorkspaceSettings>;
  updateSettings(patch: Partial<SettingsInput>): Promise<WorkspaceSettings>;

  listChannels(): Promise<Channel[]>;
  createChannel(input: ChannelInput): Promise<Channel>;
  updateChannel(id: string, patch: Partial<ChannelInput>): Promise<Channel>;
  deleteChannel(id: string): Promise<void>;

  listSuppliers(): Promise<Supplier[]>;
  createSupplier(input: SupplierInput): Promise<Supplier>;
  updateSupplier(id: string, patch: Partial<SupplierInput>): Promise<Supplier>;
  deleteSupplier(id: string): Promise<void>;

  listProducts(query?: ProductQuery): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  createProduct(input: ProductInput): Promise<Product>;
  updateProduct(id: string, patch: Partial<ProductInput>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  listOffers(productId?: string): Promise<SupplierOffer[]>;
  createOffer(input: SupplierOfferInput): Promise<SupplierOffer>;
  updateOffer(id: string, patch: Partial<SupplierOfferInput>): Promise<SupplierOffer>;
  deleteOffer(id: string): Promise<void>;
  /** Retient une offre (et désélectionne les autres du même produit). */
  selectOffer(productId: string, offerId: string | null): Promise<void>;

  listExpenses(): Promise<Expense[]>;
  createExpense(input: ExpenseInput): Promise<Expense>;
  updateExpense(id: string, patch: Partial<ExpenseInput>): Promise<Expense>;
  deleteExpense(id: string): Promise<void>;

  listAudit(limit: number): Promise<AuditEntry[]>;

  /** Notifie toute modification d'une table, y compris par l'autre associé. */
  subscribe(table: TableName, onChange: () => void): () => void;
}
