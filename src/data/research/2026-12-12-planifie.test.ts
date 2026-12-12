import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_12 } from "./2026-12-12-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_12.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
const FORBIDDEN = /garanti|certifi|polyester|nylon|coton|lycra|polaire 100|haedjar|nine|résistant/i;

describe("lot de recherche planifié du 12/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_12);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_12.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_12.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_12.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_12.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) {
        expect(c.price_cents).toBeGreaterThan(0);
        expect(c.comparable).toBe(false);
      }
      // Fournisseurs en France ou dans l'UE : pas de douane
      expect(it.customs_duty_cents).toBe(0);
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
      else {
        expect(testCost(asItem(it.ref))).toBeLessThanOrEqual(3000);
        expect(`${it.listing.title} ${it.listing.description}`).not.toMatch(FORBIDDEN);
        expect(it.listing.description).toContain("[à mesurer à réception]");
      }
    }
  });
  it("trousse de toilette : test de 11,95 €, ≈ 2,39 € pièce", () => {
    const t = asItem("2026-12-12-trousse-toilette-multi-poches");
    expect(t.verdict).toBe("a_tester");
    expect(testCost(t)).toBe(1195);
    expect(radarUnitCost(t)!.landedCost).toBeCloseTo(239, 0);
  });
  it("leggings polaire : test de 18 €, ≈ 3,60 € pièce, prix lu dans une copie d'octobre", () => {
    const l = asItem("2026-12-12-leggings-polaire-sans-pied");
    expect(testCost(l)).toBe(1800);
    expect(radarUnitCost(l)!.landedCost).toBeCloseTo(360, 0);
    expect(l.price_observed_at!.startsWith("2026-10-09")).toBe(true);
    expect(l.sources[0].status).toBe("partiel");
  });
  it("jambières : score faible, test de 9,60 € pour 10 paires", () => {
    const j = asItem("2026-12-12-jambieres-lot-1000");
    expect(j.analysis.score).toBeLessThanOrEqual(2);
    expect(testCost(j)).toBe(960);
  });
  it("chaussettes d'Allemagne écartées : minimum au-dessus du plafond de test", () => {
    const c = asItem("2026-12-12-chaussettes-allemagne-paquets");
    expect(c.verdict).toBe("deconseille");
    expect(testCost(c)).toBeGreaterThan(3000);
  });
});
