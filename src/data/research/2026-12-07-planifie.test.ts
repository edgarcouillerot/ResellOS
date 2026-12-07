import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_07 } from "./2026-12-07-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_07.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;

describe("lot de recherche planifié du 07/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_07);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_07.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_07.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_07.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_07.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) expect(c.price_cents).toBeGreaterThan(0);
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
    }
  });
  it("frais d'import : règle du projet hors UE, zéro pour un fournisseur français", () => {
    const socks = asItem("2026-12-07-chaussettes-pilates-antiderapantes");
    expect(socks.customs_duty_cents).toBe(500 + Math.round(0.2 * (socks.unit_price_max_cents! * socks.test_quantity + socks.inbound_shipping_cents)));
    expect(asItem("2026-12-07-lot-50-ceintures-fantaisie").customs_duty_cents).toBe(0);
    expect(asItem("2026-12-07-lot-100-paires-semelles").customs_duty_cents).toBe(0);
  });
  it("ceintures : test sous 30 €, ≈ 0,50 € pièce, annonce sans mesure inventée", () => {
    const belts = asItem("2026-12-07-lot-50-ceintures-fantaisie");
    expect(belts.verdict).toBe("a_tester");
    expect(testCost(belts)).toBe(2490);
    expect(radarUnitCost(belts)!.landedCost).toBeCloseTo(50, 0);
    expect(belts.listing.description).toContain("[à mesurer à réception]");
    expect(belts.listing.description).not.toMatch(/garanti|certifi/i);
  });
  it("semelles et chaussettes de Pilates écartées", () => {
    expect(testCost(asItem("2026-12-07-lot-100-paires-semelles"))).toBe(2990);
    const socks = asItem("2026-12-07-chaussettes-pilates-antiderapantes");
    // 92 + 1500/5 + 892/5 = 570,4
    expect(radarUnitCost(socks)!.landedCost).toBeCloseTo(570, 0);
    expect(radarUnitCost(socks)!.landedCost).toBeGreaterThan(socks.competition[0].price_cents);
  });
});
