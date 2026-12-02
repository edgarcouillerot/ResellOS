import { describe, expect, it } from "vitest";
import { radarPricing, radarUnitCost } from "@/lib/data/radar";
import type { Channel, RadarItem, WorkspaceSettings } from "@/lib/data/types";
import { BATCH_2026_12_02 } from "./2026-12-02-planifie";
import { RESEARCH_BATCHES } from "./index";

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

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_02.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

describe("lot de recherche planifié du 02/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES[0]).toBe(BATCH_2026_12_02);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune promesse non vérifiée dans les annonces", () => {
    expect(BATCH_2026_12_02.run.trigger).toBe("planifie");
    for (const it of BATCH_2026_12_02.items) {
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      const text = `${it.listing.title ?? ""} ${it.listing.description ?? ""}`.toLowerCase();
      expect(text).not.toMatch(/rfid|ce |certifi|garantie|soie|cuir|imperméable/);
    }
  });
  it("aucun concurrent avec un prix nul", () => {
    for (const it of BATCH_2026_12_02.items) for (const c of it.competition) expect(c.price_cents).toBeGreaterThan(0);
  });
  it("sac banane : test de 3 pièces sous 30 € et coût de revient", () => {
    const item = asItem("2026-12-02-sac-banane-nylon");
    const total = item.unit_price_max_cents! * item.test_quantity + item.inbound_shipping_cents + item.customs_duty_cents;
    expect(total).toBeLessThan(3000);
    // 167 + 1500/3 + 900/3 = 167 + 500 + 300
    expect(radarUnitCost(item)!.landedCost).toBe(967);
  });
  it("affiche les prix calculés (contrôle manuel)", () => {
    for (const it of BATCH_2026_12_02.items) {
      const r = radarPricing(asItem(it.ref), settings, vinted);
      console.log(it.name, r ? `${r.cost.landedCost} ${r.suggestions.map((s) => `${s.tier}:${s.price}/${s.profit.netProfit}`).join(" ")}` : "pas de calcul");
    }
  });
});
