import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_14 } from "./2026-12-14-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_14.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
const FORBIDDEN = /garanti|certifi|cuir|lapin|polaire|lotto|wellys|coq sportif/i;

describe("lot de recherche planifié du 14/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_14);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_14.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_14.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_14.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_14.items) {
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
  it("gants cuir : seule fiche à tester, test de 27,60 €, ≈ 9,20 € la paire", () => {
    const g = asItem("2026-12-14-gants-cuir-femme-assortis");
    expect(BATCH_2026_12_14.items.filter((i) => i.verdict !== "deconseille").map((i) => i.ref)).toEqual([g.ref]);
    expect(testCost(g)).toBe(2760);
    expect(radarUnitCost(g)!.landedCost).toBeCloseTo(920, 0);
  });
  it("gants Lotto, gants Happy time et portefeuilles Le Coq Sportif : achat minimal au-dessus du plafond de test", () => {
    for (const ref of ["2026-12-14-gants-polaire-lotto-femme", "2026-12-14-gants-femme-happy-time-lot-12", "2026-12-14-portefeuilles-le-coq-sportif-lot-258"]) {
      const it = asItem(ref);
      expect(it.verdict).toBe("deconseille");
      expect(it.test_quantity).toBe(it.moq);
      expect(testCost(it)).toBeGreaterThan(3000);
    }
  });
  it("portefeuille Wellys et sacoche : revient au-dessus du prix d'enseigne cité", () => {
    for (const ref of ["2026-12-14-portefeuille-homme-wellys", "2026-12-14-sacoche-homme-nylon-maghill"]) {
      const it = asItem(ref);
      expect(it.verdict).toBe("deconseille");
      expect(radarUnitCost(it)!.landedCost).toBeGreaterThanOrEqual(it.competition[0].price_cents - 100);
    }
    expect(radarUnitCost(asItem("2026-12-14-portefeuille-homme-wellys"))!.landedCost).toBeCloseTo(2010, 0);
    expect(radarUnitCost(asItem("2026-12-14-sacoche-homme-nylon-maghill"))!.landedCost).toBeCloseTo(2340, 0);
  });
});
