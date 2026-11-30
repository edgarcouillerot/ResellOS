"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRepository } from "./repository";
import type {
  ChannelInput,
  ExpenseInput,
  Member,
  ProductInput,
  ProductQuery,
  RadarItemInput,
  ResearchBatch,
  SettingsInput,
  StudioAsset,
  StudioAssetInput,
  SupplierInput,
  SupplierOfferInput,
  TableName,
} from "./types";

/** Chaque clé commence par le nom de la table : le temps réel invalide par préfixe. */
export const keys = {
  me: ["auth", "me"] as const,
  members: ["profiles"] as const,
  settings: ["workspace_settings"] as const,
  channels: ["channels"] as const,
  suppliers: ["suppliers"] as const,
  products: (q: ProductQuery = {}) => ["products", "list", q] as const,
  product: (id: string) => ["products", "one", id] as const,
  offers: (productId?: string) => ["supplier_offers", productId ?? "all"] as const,
  expenses: ["expenses"] as const,
  audit: (limit: number) => ["audit_log", limit] as const,
  runs: ["research_runs"] as const,
  radar: ["radar_items", "list"] as const,
  radarItem: (id: string) => ["radar_items", "one", id] as const,
  assets: (radarItemId: string) => ["studio_assets", radarItemId] as const,
};

export const REALTIME_TABLES: TableName[] = [
  "research_runs",
  "radar_items",
  "studio_assets",
  "profiles",
  "workspace_settings",
  "channels",
  "suppliers",
  "products",
  "supplier_offers",
  "expenses",
  "audit_log",
];

const repo = () => getRepository();

export function useCurrentMember() {
  const members = useMembers();
  const me = useQuery({ queryKey: keys.me, queryFn: () => repo().currentUserId() });
  const member: Member | undefined = members.data?.find((m) => m.id === me.data);
  return { member, isLoading: members.isLoading || me.isLoading, isAdmin: member?.role === "admin" };
}

export function useMembers() {
  return useQuery({ queryKey: keys.members, queryFn: () => repo().listMembers() });
}
export function useSettings() {
  return useQuery({ queryKey: keys.settings, queryFn: () => repo().getSettings() });
}
export function useChannels() {
  return useQuery({ queryKey: keys.channels, queryFn: () => repo().listChannels() });
}
export function useSuppliers() {
  return useQuery({ queryKey: keys.suppliers, queryFn: () => repo().listSuppliers() });
}
export function useProducts(q: ProductQuery = {}) {
  return useQuery({ queryKey: keys.products(q), queryFn: () => repo().listProducts(q) });
}
export function useProduct(id: string) {
  return useQuery({ queryKey: keys.product(id), queryFn: () => repo().getProduct(id) });
}
export function useOffers(productId?: string) {
  return useQuery({ queryKey: keys.offers(productId), queryFn: () => repo().listOffers(productId) });
}
export function useExpenses() {
  return useQuery({ queryKey: keys.expenses, queryFn: () => repo().listExpenses() });
}
export function useAudit(limit = 100) {
  return useQuery({ queryKey: keys.audit(limit), queryFn: () => repo().listAudit(limit) });
}

function useInvalidating<TVars, TResult>(tables: TableName[], fn: (v: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      for (const t of [...tables, "audit_log" as const]) void qc.invalidateQueries({ queryKey: [t] });
    },
  });
}

export const useUpdateMember = () =>
  useInvalidating(["profiles"], (v: { id: string; patch: Parameters<ReturnType<typeof repo>["updateMember"]>[1] }) =>
    repo().updateMember(v.id, v.patch),
  );
export const useUpdateSettings = () =>
  useInvalidating(["workspace_settings"], (patch: Partial<SettingsInput>) => repo().updateSettings(patch));

export const useCreateChannel = () => useInvalidating(["channels"], (v: ChannelInput) => repo().createChannel(v));
export const useUpdateChannel = () =>
  useInvalidating(["channels"], (v: { id: string; patch: Partial<ChannelInput> }) => repo().updateChannel(v.id, v.patch));
export const useDeleteChannel = () => useInvalidating(["channels"], (id: string) => repo().deleteChannel(id));

export const useCreateSupplier = () => useInvalidating(["suppliers"], (v: SupplierInput) => repo().createSupplier(v));
export const useUpdateSupplier = () =>
  useInvalidating(["suppliers"], (v: { id: string; patch: Partial<SupplierInput> }) =>
    repo().updateSupplier(v.id, v.patch),
  );
export const useDeleteSupplier = () =>
  useInvalidating(["suppliers", "supplier_offers"], (id: string) => repo().deleteSupplier(id));

export const useCreateProduct = () => useInvalidating(["products"], (v: ProductInput) => repo().createProduct(v));
export const useUpdateProduct = () =>
  useInvalidating(["products"], (v: { id: string; patch: Partial<ProductInput> }) => repo().updateProduct(v.id, v.patch));
export const useDeleteProduct = () =>
  useInvalidating(["products", "supplier_offers"], (id: string) => repo().deleteProduct(id));

export const useCreateOffer = () =>
  useInvalidating(["supplier_offers"], (v: SupplierOfferInput) => repo().createOffer(v));
export const useDeleteOffer = () => useInvalidating(["supplier_offers"], (id: string) => repo().deleteOffer(id));
export const useSelectOffer = () =>
  useInvalidating(["supplier_offers"], (v: { productId: string; offerId: string | null }) =>
    repo().selectOffer(v.productId, v.offerId),
  );

export const useCreateExpense = () => useInvalidating(["expenses"], (v: ExpenseInput) => repo().createExpense(v));
export const useDeleteExpense = () => useInvalidating(["expenses"], (id: string) => repo().deleteExpense(id));

export function useResearchRuns() {
  return useQuery({ queryKey: keys.runs, queryFn: () => repo().listResearchRuns() });
}
export function useRadarItems() {
  return useQuery({ queryKey: keys.radar, queryFn: () => repo().listRadarItems() });
}
export function useRadarItem(id: string) {
  return useQuery({ queryKey: keys.radarItem(id), queryFn: () => repo().getRadarItem(id) });
}
export function useStudioAssets(radarItemId: string) {
  return useQuery({ queryKey: keys.assets(radarItemId), queryFn: () => repo().listStudioAssets(radarItemId) });
}

export const useImportResearch = () =>
  useInvalidating(["research_runs", "radar_items", "suppliers"], (b: ResearchBatch) => repo().importResearchBatch(b));
export const useUpdateRadarItem = () =>
  useInvalidating(["radar_items"], (v: { id: string; patch: Partial<RadarItemInput> }) =>
    repo().updateRadarItem(v.id, v.patch),
  );
export const usePromoteRadarItem = () =>
  useInvalidating(["radar_items", "products", "supplier_offers"], (id: string) => repo().promoteRadarItem(id));

export const useUploadStudioAsset = () =>
  useInvalidating(["studio_assets"], (v: { input: Omit<StudioAssetInput, "storage_path">; blob: Blob }) =>
    repo().uploadStudioAsset(v.input, v.blob),
  );
export const useUpdateStudioAsset = () =>
  useInvalidating(["studio_assets"], (v: { id: string; patch: Partial<Pick<StudioAsset, "kept" | "note">> }) =>
    repo().updateStudioAsset(v.id, v.patch),
  );
export const useDeleteStudioAsset = () => useInvalidating(["studio_assets"], (id: string) => repo().deleteStudioAsset(id));

/** URL signée (1 h) d'un fichier du studio, partagée entre associés via le stockage privé. */
export function useStudioAssetUrl(asset: StudioAsset) {
  return useQuery({
    queryKey: ["studio_assets", "url", asset.storage_path],
    queryFn: () => repo().studioAssetUrl(asset),
    staleTime: 50 * 60 * 1000,
  });
}
