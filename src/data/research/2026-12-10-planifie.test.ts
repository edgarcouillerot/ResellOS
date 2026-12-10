import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_10 } from "./2026-12-10-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_10.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;

describe("lot de recherche planifié du 10/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_10);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });
  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_10.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_10.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_10.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_10.items) {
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
  it("étoles pashmina : test sous 30 €, ≈ 5,88 € pièce, annonce sans matière ni mesure inventées", () => {
    const t = asItem("2026-12-10-etole-pashmina");
    expect(t.verdict).toBe("a_tester");
    expect(testCost(t)).toBe(2940);
    expect(radarUnitCost(t)!.landedCost).toBeCloseTo(588, 0);
    expect(t.listing.description).toContain("[à mesurer à réception]");
    expect(`${t.listing.title} ${t.listing.description}`).not.toMatch(/cachemire|cashmere|soie|pashmina|garanti|certifi/i);
  });
  it("bagues : test ≈ 8 €, prix estimé, aucune allégation de matière", () => {
    const b = asItem("2026-12-10-bagues-acier-lot");
    expect(b.verdict).toBe("a_tester");
    expect(b.price_status).toBe("estime");
    expect(testCost(b)).toBe(800);
    expect(`${b.listing.title} ${b.listing.description}`).not.toMatch(/inox|hypoallerg|sans nickel|garanti|certifi/i);
  });
  it("étoles bambou et chaussons sont écartés car au-dessus du plafond de 30 €", () => {
    for (const ref of ["2026-12-10-etoles-bambou-lot-77", "2026-12-10-chaussons-fourres-femme-48"]) {
      const it = asItem(ref);
      expect(it.verdict).toBe("deconseille");
      expect(testCost(it)).toBeGreaterThan(3000);
    }
  });
});
