import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_08 } from "./2026-12-08-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_08.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;

describe("lot de recherche planifié du 08/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_08);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_08.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_08.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_08.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_08.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) {
        expect(c.price_cents).toBeGreaterThan(0);
        expect(c.comparable).toBe(false);
      }
      // Fournisseurs France ou UE : pas de douane
      expect(it.customs_duty_cents).toBe(0);
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
    }
  });
  it("bandanas : test à 30 € au plus, ≈ 2,50 € pièce, annonce sans mesure inventée", () => {
    const b = asItem("2026-12-08-lot-12-bandanas-coton");
    expect(b.verdict).toBe("a_tester");
    expect(testCost(b)).toBe(3000);
    expect(radarUnitCost(b)!.landedCost).toBeCloseTo(250, 0);
    expect(b.listing.description).toContain("[à mesurer à réception]");
    expect(b.listing.description).not.toMatch(/garanti|certifi/i);
  });
  it("cravates et colliers écartés car au-dessus du plafond de 30 €", () => {
    expect(testCost(asItem("2026-12-08-mix-50-cravates-noeuds-papillon"))).toBe(3700);
    expect(testCost(asItem("2026-12-08-lot-133-colliers-fantaisie"))).toBeGreaterThan(3000);
  });
});
