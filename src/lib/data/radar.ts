import { computeUnitCost, suggestPrices, type MarginTargets, type PriceSuggestion, type UnitCost } from "@/lib/pricing/engine";
import { saleDefaults, taxFromSettings } from "@/lib/pricing/context";
import type { Channel, ProductInput, RadarItem, SupplierOfferInput, WorkspaceSettings } from "./types";

/**
 * Coût de revient prudent d'une fiche du radar : prix unitaire haut de la fourchette,
 * port et douane répartis sur la quantité de test.
 */
export function radarUnitCost(item: RadarItem): UnitCost | null {
  const unit = item.unit_price_max_cents ?? item.unit_price_min_cents;
  if (unit === null) return null;
  return computeUnitCost({
    unitPrice: unit,
    quantity: item.test_quantity,
    inboundShipping: item.inbound_shipping_cents,
    customsDutyPerUnit: 0,
    otherSourcingCosts: item.customs_duty_cents,
  });
}

/** Prix neufs relevés chez les concurrents, en centimes. */
export function competitorNewPrices(item: RadarItem): number[] {
  return item.competition
    .filter((c) => c.comparable && c.condition === "neuf" && c.price_cents > 0)
    .map((c) => c.price_cents);
}

export interface RadarPricingResult {
  cost: UnitCost;
  suggestions: PriceSuggestion[];
}

export function radarPricing(
  item: RadarItem,
  settings: WorkspaceSettings,
  channel: Channel | null | undefined,
): RadarPricingResult | null {
  const cost = radarUnitCost(item);
  if (!cost) return null;
  const targets: MarginTargets = {
    competitifBp: settings.target_margin_competitif_bp,
    standardBp: settings.target_margin_standard_bp,
    superieurBp: settings.target_margin_superieur_bp,
  };
  const suggestions = suggestPrices(
    cost.landedCost,
    saleDefaults(settings, channel),
    taxFromSettings(settings),
    competitorNewPrices(item),
    targets,
  );
  return { cost, suggestions };
}

/** Prix retenu : saisi à la main, sinon palier recommandé, sinon palier standard. */
export function chosenPrice(item: RadarItem, suggestions: PriceSuggestion[]): number | null {
  if (item.pricing.manual_price_cents) return item.pricing.manual_price_cents;
  const tier = item.pricing.recommended_tier ?? "standard";
  return suggestions.find((s) => s.tier === tier)?.price ?? suggestions[0]?.price ?? null;
}

/** Transforme une fiche du radar en fiche catalogue + offre fournisseur. */
export function radarToProduct(item: RadarItem): {
  product: ProductInput;
  offer: Omit<SupplierOfferInput, "product_id"> | null;
} {
  const confirmed = item.characteristics.filter((c) => c.status === "confirme").map((c) => `${c.label} : ${c.value}`);
  const product: ProductInput = {
    title: (item.listing.title || item.name).slice(0, 160),
    description: item.listing.description ?? item.description,
    category: item.category,
    status: "a_tester",
    brand: null,
    dimensions: item.listing.dimensions ?? null,
    weight_g: null,
    included_accessories: item.listing.included ?? [],
    // Rien n'est « vérifié sur l'exemplaire » tant que l'article n'est pas reçu
    verified_features: [],
    market_prices_cents: competitorNewPrices(item),
    market_prices_note: item.competition.length
      ? `Prix neufs relevés le ${new Date(item.competition[0].observed_at).toLocaleDateString("fr-FR")} : ${item.competition
          .map((c) => c.label)
          .join(", ")}`
      : null,
    target_channel_id: null,
    target_price_cents: item.pricing.manual_price_cents ?? null,
    notes: [
      `Importé du Product Radar (${item.ref}).`,
      confirmed.length ? `Caractéristiques annoncées par le fournisseur : ${confirmed.join(" ; ")}` : null,
      item.risks.length ? `Risques : ${item.risks.join(" ; ")}` : null,
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 5000),
  };
  const unit = item.unit_price_max_cents ?? item.unit_price_min_cents;
  const offer =
    unit === null
      ? null
      : {
          supplier_id: item.supplier_id,
          url: item.supplier_url,
          unit_price_cents: unit,
          quantity: item.test_quantity,
          inbound_shipping_cents: item.inbound_shipping_cents,
          customs_duty_cents: 0,
          other_costs_cents: item.customs_duty_cents,
          origin: "import" as const,
          observed_at: item.price_observed_at ?? item.created_at,
          is_selected: false,
          notes: `Prix ${item.price_status === "consulte" ? "consulté" : "estimé"}, port ${item.shipping_status === "consulte" ? "consulté" : "estimé"}. Source : radar.`,
        };
  return { product, offer };
}
