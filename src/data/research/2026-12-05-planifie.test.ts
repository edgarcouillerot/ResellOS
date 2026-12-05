import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_05 } from "./2026-12-05-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_05.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
/** Forfait 500 c + TVA 20 % sur (marchandise + port). */
const expectedCustoms = (it: RadarItem) => 500 + Math.round(0.2 * (it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents));

describe("lot de recherche planifié du 05/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES[0]).toBe(BATCH_2026_12_05);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, aucune annonce rédigée pour un produit déconseillé", () => {
    expect(BATCH_2026_12_05.run.trigger).toBe("planifie");
    for (const s of BATCH_2026_12_05.run.sources_checked) expect(s.url).not.toMatch(/vinted/);
    for (const it of BATCH_2026_12_05.items) {
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) expect(c.price_cents).toBeGreaterThan(0);
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
    }
  });
  it("frais d'import calculés selon la règle du projet", () => {
    for (const it of BATCH_2026_12_05.items) expect(it.customs_duty_cents).toBe(expectedCustoms(asItem(it.ref)));
  });
  it("prix convertis depuis le dollar marqués estimés", () => {
    for (const ref of ["2026-12-05-bandeau-tricot-double", "2026-12-05-cagoule-maille", "2026-12-05-porte-cles-pompon"]) {
      expect(asItem(ref).price_status).toBe("estime");
    }
  });
  it("bandeau et cagoule écartés parce que le test dépasse 30 €", () => {
    expect(testCost(asItem("2026-12-05-bandeau-tricot-double"))).toBeGreaterThan(3000);
    expect(testCost(asItem("2026-12-05-cagoule-maille"))).toBeGreaterThan(3000);
  });
  it("barrette et porte-clés : revient juste, mais marché neuf sous 8 €", () => {
    const barrette = asItem("2026-12-05-barrette-grand-noeud-ruban");
    // 48 + 1500/10 + 896/10 = 287,6
    expect(radarUnitCost(barrette)!.landedCost).toBeCloseTo(288, 0);
    const pompon = asItem("2026-12-05-porte-cles-pompon");
    // 36 + 150 + 87,2 = 273,2
    expect(radarUnitCost(pompon)!.landedCost).toBeCloseTo(273, 0);
    for (const it of [barrette, pompon]) {
      expect(it.verdict).toBe("deconseille");
      expect(Math.max(...it.competition.map((c) => c.price_cents))).toBeLessThan(800);
    }
  });
});
