import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_06 } from "./2026-12-06-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_06.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;

describe("lot de recherche planifié du 06/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES[0]).toBe(BATCH_2026_12_06);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_06.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_06.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_06.run.sources_checked) expect(s.url).not.toMatch(/vinted/);
    for (const it of BATCH_2026_12_06.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) expect(c.price_cents).toBeGreaterThan(0);
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
    }
  });
  it("frais d'import : règle du projet hors UE, zéro pour un fournisseur français", () => {
    const bonnet = asItem("2026-12-06-bonnet-nuit-satin");
    expect(bonnet.customs_duty_cents).toBe(500 + Math.round(0.2 * (bonnet.unit_price_max_cents! * bonnet.test_quantity + bonnet.inbound_shipping_cents)));
    expect(asItem("2026-12-06-lot-100-accessoires-cheveux").customs_duty_cents).toBe(0);
    expect(asItem("2026-12-06-lot-300-scrapbooking").customs_duty_cents).toBe(0);
  });
  it("lot cheveux : test sous 30 €, ≈ 0,29 € pièce, annonce sans mesure inventée", () => {
    const lot = asItem("2026-12-06-lot-100-accessoires-cheveux");
    expect(lot.verdict).toBe("a_tester");
    expect(testCost(lot)).toBe(2930);
    expect(radarUnitCost(lot)!.landedCost).toBeCloseTo(29, 0);
    expect(lot.listing.description).toContain("[à");
    expect(lot.listing.description).not.toMatch(/garanti|certifi/i);
  });
  it("bonnet et scrapbooking écartés", () => {
    const bonnet = asItem("2026-12-06-bonnet-nuit-satin");
    // 64 + 1500/5 + 864/5 = 536,8
    expect(radarUnitCost(bonnet)!.landedCost).toBeCloseTo(537, 0);
    expect(radarUnitCost(bonnet)!.landedCost).toBeGreaterThan(bonnet.competition[0].price_cents - 20);
    expect(testCost(asItem("2026-12-06-lot-300-scrapbooking"))).toBeGreaterThan(3000);
  });
});
