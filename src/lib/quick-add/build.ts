import type { ExtractedProduct } from "@/lib/ai/extract";
import type { ProductInput, SupplierInput } from "@/lib/data/types";
import type { ParsedLink } from "./link";

/** Sites qui expédient depuis l'extérieur de l'UE : la douane par défaut des réglages s'applique. */
export const NON_EU_SITES = new Set(["aliexpress", "temu", "shein", "alibaba", "cj", "dhgate", "1688"]);

export interface QuickAddDraft {
  link: ParsedLink | null;
  title: string;
  priceCents: number | null;
  capture: ExtractedProduct | null;
}

/** Fiche produit minimale ; tout ce qui vient de l'IA est signalé comme « à vérifier ». */
export function draftToProduct(d: QuickAddDraft): ProductInput {
  const notes: string[] = [];
  if (d.link) notes.push(`Source : ${d.link.url}`);
  if (d.capture) {
    const extra = [d.capture.sold, d.capture.rating, d.capture.shipping].filter(Boolean).join(" · ");
    notes.push(`Lu par l'IA sur une capture (à vérifier)${extra ? ` : ${extra}` : ""}.`);
  }
  const lines: string[] = [];
  if (d.capture?.description) lines.push(d.capture.description);
  if (d.capture?.characteristics.length) {
    lines.push("", "Caractéristiques lues sur la capture (à vérifier) :");
    for (const c of d.capture.characteristics) lines.push(`- ${c.label} : ${c.value}`);
  }
  return {
    title: d.title.trim().slice(0, 160),
    description: lines.length ? lines.join("\n").slice(0, 10000) : null,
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
    notes: notes.length ? notes.join("\n").slice(0, 5000) : null,
  };
}

export function supplierFromLink(link: ParsedLink): SupplierInput {
  const origin = new URL(link.url).origin;
  return {
    name: link.site?.name ?? link.host.replace(/^www\./, ""),
    website: origin,
    country: null,
    delivery_days_min: null,
    delivery_days_max: null,
    min_order_qty: null,
    ships_to_customer: false,
    return_policy: null,
    integration: "aucune",
    reliability: null,
    notes: "Créé automatiquement à l'ajout d'un produit par lien.",
  };
}
