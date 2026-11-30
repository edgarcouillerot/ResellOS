import type { ExpenseCategory, ProductStatus, SupplierIntegration } from "./types";

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  idee: "Idée",
  a_tester: "À tester",
  commande: "Commandé",
  en_stock: "En stock",
  en_vente: "En vente",
  vendu: "Vendu",
  archive: "Archivé",
};

export const PRODUCT_STATUS_ORDER: ProductStatus[] = [
  "idee",
  "a_tester",
  "commande",
  "en_stock",
  "en_vente",
  "vendu",
  "archive",
];

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  achat_marchandise: "Achat de marchandise",
  echantillon: "Échantillon",
  port: "Frais de port",
  douane: "Douane",
  emballage: "Emballage",
  frais_plateforme: "Frais de plateforme",
  materiel: "Matériel",
  logiciel: "Logiciel",
  autre: "Autre",
};

/** Catégories qui consomment le budget commercial (approvisionnement). */
export const SOURCING_CATEGORIES: ExpenseCategory[] = [
  "achat_marchandise",
  "echantillon",
  "port",
  "douane",
];

export const INTEGRATION_LABELS: Record<SupplierIntegration, string> = {
  aucune: "Aucune",
  api: "API officielle",
  csv: "Fichier CSV / XML",
};

/** Libellé précédé de son article, pour le journal (« a ajouté la dépense »). */
export const TABLE_LABELS_ARTICLE: Record<string, string> = {
  profiles: "le profil d'associé",
  workspace_settings: "les réglages",
  channels: "le canal de vente",
  suppliers: "le fournisseur",
  products: "le produit",
  supplier_offers: "l'offre fournisseur",
  expenses: "la dépense",
  research_runs: "la recherche",
  radar_items: "la fiche radar",
  studio_assets: "l'image du studio",
};

export const TABLE_LABELS: Record<string, string> = {
  profiles: "Associé",
  workspace_settings: "Réglages",
  channels: "Canal de vente",
  suppliers: "Fournisseur",
  products: "Produit",
  supplier_offers: "Offre fournisseur",
  expenses: "Dépense",
  research_runs: "Recherche",
  radar_items: "Fiche radar",
  studio_assets: "Image du studio",
};
