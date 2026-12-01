import { describe, expect, it } from "vitest";
import { BATCH_2026_11_30 } from "@/data/research/2026-11-30-agent";
import { BATCH_2026_12_01 } from "@/data/research/2026-12-01-planifie";
import { chosenPrice, competitorNewPrices, radarPricing, radarToProduct, radarUnitCost } from "./radar";
import type { Channel, RadarItem, WorkspaceSettings } from "./types";

const settings: WorkspaceSettings = {
  vat_regime: "franchise",
  vat_rate_bp: 2000,
  social_rate_bp: 1230,
  default_customs_duty_cents: 0,
  default_packaging_cents: 50,
  default_return_rate_bp: 500,
  default_return_cost_cents: 600,
  target_margin_competitif_bp: 1500,
  target_margin_standard_bp: 3000,
  target_margin_superieur_bp: 4500,
  commercial_budget_cents: 10000,
  updated_at: "",
};
const vinted: Channel = {
  id: "c",
  name: "Vinted Pro",
  fee_bp: 0,
  fee_fixed_cents: 0,
  buyer_pays_shipping: true,
  authentic_photos_required: true,
  fees_verified: false,
  notes: null,
  active: true,
  created_at: "",
};

function asItem(i: number): RadarItem {
  const { supplier_ref: _s, ...it } = BATCH_2026_11_30.items[i];
  void _s;
  return { ...it, id: `r${i}`, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "2026-11-30T00:00:00Z", updated_at: "" };
}

describe("lot de recherche du 30/11/2026", () => {
  it("contient au moins 5 produits, chacun avec au moins une source", () => {
    expect(BATCH_2026_11_30.items.length).toBeGreaterThanOrEqual(5);
    for (const it of BATCH_2026_11_30.items) {
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
    }
  });
  it("n'annonce aucune caractéristique non vérifiée dans les annonces", () => {
    for (const it of BATCH_2026_11_30.items) {
      const text = `${it.listing.title ?? ""} ${it.listing.description ?? ""}`.toLowerCase();
      expect(text).not.toMatch(/rfid|ce |certifi|garantie/);
    }
  });
  it("références uniques", () => {
    const refs = BATCH_2026_11_30.items.map((i) => i.ref);
    expect(new Set(refs).size).toBe(refs.length);
  });
});

describe("calculs du radar", () => {
  it("coût de revient de l'étui à bijoux : prix haut + port et import répartis sur 10", () => {
    const cost = radarUnitCost(asItem(0))!;
    // 93 + 1500/10 + 985/10 = 93 + 150 + 98,5 → 342 (arrondi des parts)
    expect(cost.landedCost).toBe(93 + 150 + 99);
  });
  it("ignore les concurrents non comparables", () => {
    expect(competitorNewPrices(asItem(0))).toEqual([]);
  });
  it("propose 3 prix et applique le palier recommandé", () => {
    const item = asItem(0);
    const r = radarPricing(item, settings, vinted)!;
    expect(r.suggestions).toHaveLength(3);
    expect(r.suggestions.every((s) => s.profit.netProfit > 0)).toBe(true);
    expect(chosenPrice(item, r.suggestions)).toBe(r.suggestions.find((s) => s.tier === "superieur")!.price);
    expect(chosenPrice({ ...item, pricing: { ...item.pricing, manual_price_cents: 1490 } }, r.suggestions)).toBe(1490);
  });
  it("sans prix d'achat, aucun calcul", () => {
    const pince = asItem(BATCH_2026_11_30.items.findIndex((i) => i.ref.includes("pince")));
    expect(radarPricing(pince, settings, vinted)).toBeNull();
  });
  it("la fiche catalogue n'affirme rien comme vérifié sur l'exemplaire", () => {
    const { product, offer } = radarToProduct(asItem(1));
    expect(product.verified_features).toEqual([]);
    expect(offer?.unit_price_cents).toBe(155);
    expect(offer?.origin).toBe("import");
  });
  it("affiche les prix calculés (contrôle manuel)", () => {
    for (let i = 0; i < 3; i++) {
      const r = radarPricing(asItem(i), settings, vinted)!;
      console.log(asItem(i).name, r.cost.landedCost, r.suggestions.map((s) => `${s.tier}:${s.price}/${s.profit.netProfit}`).join(" "));
    }
  });
});

describe("lots de recherche planifiés", () => {
  it("chaque lot : sources https, refs uniques, aucune promesse non vérifiée dans les annonces", async () => {
    const { RESEARCH_BATCHES } = await import("@/data/research");
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
    for (const b of RESEARCH_BATCHES) {
      for (const it of b.items) {
        expect(it.sources.length).toBeGreaterThan(0);
        for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
        const text = `${it.listing.title ?? ""} ${it.listing.description ?? ""}`.toLowerCase();
        expect(text).not.toMatch(/rfid|ce |certifi|garantie/);
      }
    }
  });
  it("lot du 01/12/2026 : prix de l'étui à lunettes", () => {
    const { supplier_ref: _s, ...it } = BATCH_2026_12_01.items[0];
    void _s;
    const item: RadarItem = { ...it, id: "e", run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
    const r = radarPricing(item, settings, vinted)!;
    // 35 + 1500/10 + 870/10 = 35 + 150 + 87
    expect(r.cost.landedCost).toBe(272);
    console.log(item.name, r.cost.landedCost, r.suggestions.map((s) => `${s.tier}:${s.price}/${s.profit.netProfit}`).join(" "));
  });
});
