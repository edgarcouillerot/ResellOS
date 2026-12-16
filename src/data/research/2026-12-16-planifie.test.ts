import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_16 } from "./2026-12-16-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_16.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
const FORBIDDEN = /garanti|certifi|soie|coton|fait main|fait-main|100 ?%|premium|haut de gamme/i;

describe("lot de recherche planifié du 16/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_16);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });

  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_16.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_16.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_16.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_16.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) {
        expect(c.price_cents).toBeGreaterThan(0);
        expect(c.comparable).toBe(false);
      }
      expect(it.shipping_status).toBe("estime");
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
      else {
        expect(testCost(asItem(it.ref))).toBeLessThanOrEqual(3000);
        expect(`${it.listing.title} ${it.listing.description}`).not.toMatch(FORBIDDEN);
        expect(it.listing.description).toContain("[à mesurer à réception]");
      }
    }
  });

  it("douane hors UE : 3 € de droit + 2 € de frais + TVA import 20 % sur marchandise et port", () => {
    for (const raw of BATCH_2026_12_16.items) {
      const it = asItem(raw.ref);
      const vat = Math.round((it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents) * 0.2);
      expect(it.customs_duty_cents).toBe(500 + vat);
    }
  });

  it("coûts de test et de revient", () => {
    const expected: Record<string, [number, number]> = {
      "2026-12-16-pochette-costume-motifs-muyang": [2996, 300],
      "2026-12-16-pochette-costume-blanche-coton-haoshuai": [3092, 309],
      "2026-12-16-mouchoirs-coton-rayures-insignia": [2646, 221],
      "2026-12-16-mouchoirs-brodes-festonnes-fanni": [2919, 243],
    };
    expect(BATCH_2026_12_16.items.map((i) => i.ref).sort()).toEqual(Object.keys(expected).sort());
    expect(BATCH_2026_12_16.items.filter((i) => i.verdict !== "deconseille").map((i) => i.ref)).toEqual([
      "2026-12-16-pochette-costume-motifs-muyang",
    ]);
    for (const [ref, [test, unit]] of Object.entries(expected)) {
      const it = asItem(ref);
      expect(testCost(it)).toBe(test);
      expect(radarUnitCost(it)!.landedCost).toBeCloseTo(unit, 0);
    }
  });

  it("pochette blanche : achat minimal au-dessus du plafond de test", () => {
    const it = asItem("2026-12-16-pochette-costume-blanche-coton-haoshuai");
    expect(it.verdict).toBe("deconseille");
    expect(it.test_quantity).toBe(it.moq);
    expect(testCost(it)).toBeGreaterThan(3000);
  });
});
