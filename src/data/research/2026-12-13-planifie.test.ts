import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_13 } from "./2026-12-13-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_13.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
const FORBIDDEN = /garanti|certifi|acrylique|laine|polyester|coton|124 cm|wenko/i;

describe("lot de recherche planifié du 13/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_13);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_13.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_13.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_13.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_13.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) {
        expect(c.price_cents).toBeGreaterThan(0);
        expect(c.comparable).toBe(false);
      }
      // Fournisseurs en France : pas de douane
      expect(it.customs_duty_cents).toBe(0);
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
      else {
        expect(testCost(asItem(it.ref))).toBeLessThanOrEqual(3000);
        expect(`${it.listing.title} ${it.listing.description}`).not.toMatch(FORBIDDEN);
        expect(it.listing.description).toContain("[à mesurer à réception]");
      }
    }
  });
  it("écharpe-col : seule fiche à tester, test de 27 €, ≈ 5,40 € pièce", () => {
    const e = asItem("2026-12-13-echarpe-col-grosse-maille");
    expect(BATCH_2026_12_13.items.filter((i) => i.verdict !== "deconseille").map((i) => i.ref)).toEqual([e.ref]);
    expect(testCost(e)).toBe(2700);
    expect(radarUnitCost(e)!.landedCost).toBeCloseTo(540, 0);
    expect(e.analysis.score).toBeLessThanOrEqual(2);
  });
  it("plaid, tablier et porte sèche-cheveux : revient au-dessus du prix de l'enseigne citée", () => {
    for (const ref of ["2026-12-13-plaid-polaire-franges-125x150", "2026-12-13-tablier-cuisine-motifs-chats"]) {
      const it = asItem(ref);
      expect(it.verdict).toBe("deconseille");
      expect(radarUnitCost(it)!.landedCost).toBeGreaterThan(it.competition[0].price_cents);
    }
    const w = asItem("2026-12-13-porte-seche-cheveux-wenko");
    expect(w.verdict).toBe("deconseille");
    expect(radarUnitCost(w)!.landedCost).toBeCloseTo(1236, 0);
  });
  it("boîtes à bijoux en bois écartées : lot au-dessus du plafond de test", () => {
    const b = asItem("2026-12-13-boites-bijoux-bois-lot-12");
    expect(b.verdict).toBe("deconseille");
    expect(testCost(b)).toBeGreaterThan(3000);
  });
});
