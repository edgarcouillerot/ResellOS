import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_15 } from "./2026-12-15-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_15.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
const FORBIDDEN = /garanti|certifi|naturel|quartz|hématite|oeil de tigre|œil de tigre|aventurine|turquoise|obsidienne|argent|nickel|protection|énergie|vertu/i;

describe("lot de recherche planifié du 15/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_15);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_15.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_15.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_15.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_15.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) {
        expect(c.price_cents).toBeGreaterThan(0);
        expect(c.comparable).toBe(false);
      }
      // Fournisseurs dans l'UE : pas de douane
      expect(it.customs_duty_cents).toBe(0);
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
      else {
        expect(testCost(asItem(it.ref))).toBeLessThanOrEqual(3000);
        expect(`${it.listing.title} ${it.listing.description}`).not.toMatch(FORBIDDEN);
        expect(it.listing.description).toContain("[à mesurer à réception]");
      }
    }
  });
  it("coûts de test et de revient des trois fiches à tester", () => {
    const expected: Record<string, [number, number]> = {
      "2026-12-15-bracelets-multirangs-chips-pierres": [1800, 360],
      "2026-12-15-bracelet-perles-8mm-fait-main": [2400, 800],
      "2026-12-15-bracelets-coquillage-lot-12": [2904, 242],
    };
    expect(BATCH_2026_12_15.items.filter((i) => i.verdict !== "deconseille").map((i) => i.ref).sort()).toEqual(Object.keys(expected).sort());
    for (const [ref, [test, unit]] of Object.entries(expected)) {
      const it = asItem(ref);
      expect(testCost(it)).toBe(test);
      expect(radarUnitCost(it)!.landedCost).toBeCloseTo(unit, 0);
    }
  });
  it("bracelets Fimo et chaussettes : achat minimal au-dessus du plafond de test", () => {
    for (const ref of ["2026-12-15-bracelets-fimo-perles-lot-12", "2026-12-15-chaussettes-hiver-paquets-nipa"]) {
      const it = asItem(ref);
      expect(it.verdict).toBe("deconseille");
      expect(it.test_quantity).toBe(it.moq);
      expect(testCost(it)).toBeGreaterThan(3000);
    }
  });
});
