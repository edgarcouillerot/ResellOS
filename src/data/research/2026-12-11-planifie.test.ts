import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_11 } from "./2026-12-11-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_11.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
const FORBIDDEN = /garanti|certifi|italie|recycl|modal|nylon|borsalino/i;

describe("lot de recherche planifié du 11/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_11);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_11.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_11.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_11.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_11.items) {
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
    }
  });
  it("collants plumetis : test de 18 € avec TVA prudente, ≈ 3,60 € pièce, annonce sans allégation", () => {
    const p = asItem("2026-12-11-collants-plumetis-noir-s");
    expect(p.verdict).toBe("a_tester");
    expect(testCost(p)).toBe(1800);
    expect(radarUnitCost(p)!.landedCost).toBeCloseTo(360, 0);
    expect(`${p.listing.title} ${p.listing.description}`).not.toMatch(FORBIDDEN);
    expect(p.listing.description).toContain("[à vérifier sur l'étiquette à réception]");
  });
  it("collants opaques : test de 12 €, ≈ 1,20 € la paire, mesures à prendre à réception", () => {
    const o = asItem("2026-12-11-collants-opaques-modal");
    expect(o.verdict).toBe("a_tester");
    expect(testCost(o)).toBe(1200);
    expect(radarUnitCost(o)!.landedCost).toBeCloseTo(120, 0);
    expect(o.listing.description).toContain("[à mesurer à réception]");
    expect(`${o.listing.title} ${o.listing.description}`).not.toMatch(FORBIDDEN);
  });
  it("les deux tests du même vendeur tiennent ensemble sous 30 € avec un seul port", () => {
    const p = asItem("2026-12-11-collants-plumetis-noir-s");
    const o = asItem("2026-12-11-collants-opaques-modal");
    expect(testCost(p) + testCost(o) - o.inbound_shipping_cents).toBeLessThanOrEqual(3000);
  });
  it("bérets, nœuds papillon et chapeaux Ecua-Andino sont écartés", () => {
    const b = asItem("2026-12-11-berets-chapeaux-feutre");
    expect(b.verdict).toBe("deconseille");
    expect(b.price_status).toBe("estime");
    expect(radarUnitCost(b)!.landedCost).toBeGreaterThan(799);
    for (const ref of ["2026-12-11-noeuds-papillon-lot-191", "2026-12-11-chapeaux-ecua-andino-lot-12"]) {
      const it = asItem(ref);
      expect(it.verdict).toBe("deconseille");
      expect(testCost(it)).toBeGreaterThan(3000);
    }
  });
});
