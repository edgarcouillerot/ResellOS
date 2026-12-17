import { describe, expect, it } from "vitest";
import { radarUnitCost } from "@/lib/data/radar";
import type { RadarItem } from "@/lib/data/types";
import { BATCH_2026_12_17 } from "./2026-12-17-planifie";
import { RESEARCH_BATCHES } from "./index";

function asItem(ref: string): RadarItem {
  const found = BATCH_2026_12_17.items.find((i) => i.ref === ref)!;
  const { supplier_ref: _s, ...it } = found;
  void _s;
  return { ...it, id: ref, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "", updated_at: "" };
}

const testCost = (it: RadarItem) => it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents + it.customs_duty_cents;
const FORBIDDEN = /garanti|certifi|soie|coton|acier|argent massif|plaqué or|nickel|hypoallerg|fait main|fait-main|100 ?%|premium|haut de gamme/i;

describe("lot de recherche planifié du 17/12/2026", () => {
  it("est dans l'index, avec des refs de run et de fiches uniques", () => {
    expect(RESEARCH_BATCHES).toContain(BATCH_2026_12_17);
    const runRefs = RESEARCH_BATCHES.map((b) => b.run.ref);
    expect(new Set(runRefs).size).toBe(runRefs.length);
    const itemRefs = RESEARCH_BATCHES.flatMap((b) => b.items.map((i) => i.ref));
    expect(new Set(itemRefs).size).toBe(itemRefs.length);
  });

  it("sources https, aucune page Vinted, fournisseurs déclarés, aucune annonce pour un produit déconseillé", () => {
    expect(BATCH_2026_12_17.run.trigger).toBe("planifie");
    const supplierRefs = new Set((BATCH_2026_12_17.suppliers ?? []).map((s) => s.ref));
    for (const s of BATCH_2026_12_17.run.sources_checked) {
      expect(s.url).not.toMatch(/vinted/);
      expect(s.url).toMatch(/^https:\/\//);
    }
    for (const it of BATCH_2026_12_17.items) {
      expect(supplierRefs.has(it.supplier_ref!)).toBe(true);
      expect(it.sources.length).toBeGreaterThan(0);
      for (const s of it.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of it.competition) {
        expect(c.price_cents).toBeGreaterThan(0);
        expect(c.comparable).toBe(false);
      }
      if (it.verdict === "deconseille") expect(it.listing).toEqual({});
      else {
        expect(it.shipping_status).toBe("estime");
        expect(testCost(asItem(it.ref))).toBeLessThanOrEqual(3000);
        expect(`${it.listing.title} ${it.listing.description}`).not.toMatch(FORBIDDEN);
        expect(it.listing.description).toContain("[à mesurer à réception]");
      }
    }
  });

  it("douane hors UE : 3 € de droit + 2 € de frais + TVA import 20 % sur marchandise et port ; aucune douane depuis la France", () => {
    for (const raw of BATCH_2026_12_17.items) {
      const it = asItem(raw.ref);
      const fromEu = BATCH_2026_12_17.suppliers!.find((s) => s.ref === raw.supplier_ref)!.country === "France";
      if (fromEu) {
        expect(it.customs_duty_cents).toBe(0);
        continue;
      }
      const vat = Math.round((it.unit_price_max_cents! * it.test_quantity + it.inbound_shipping_cents) * 0.2);
      expect(it.customs_duty_cents).toBe(500 + vat);
    }
  });

  it("conversion $US au taux Banque de France du 07/12/2026", () => {
    expect(asItem("2026-12-17-chaine-cheville-elephant-right-grand").unit_price_max_cents).toBe(92);
    expect(asItem("2026-12-17-chaine-cheville-boheme-qiqi").unit_price_max_cents).toBe(36);
    expect(asItem("2026-12-17-etiquette-bagage-pvc-zhongshan").unit_price_max_cents).toBe(55);
  });

  it("coûts de test et de revient", () => {
    const expected: Record<string, [number, number]> = {
      "2026-12-17-chaine-cheville-elephant-right-grand": [2962, 494],
      "2026-12-17-chaine-cheville-boheme-qiqi": [2818, 235],
      "2026-12-17-etiquette-bagage-pvc-zhongshan": [2960, 296],
      "2026-12-17-lot-60-cordons-lunettes-troc118": [3500, 58],
    };
    expect(BATCH_2026_12_17.items.map((i) => i.ref).sort()).toEqual(Object.keys(expected).sort());
    expect(BATCH_2026_12_17.items.filter((i) => i.verdict !== "deconseille").map((i) => i.ref)).toEqual([
      "2026-12-17-chaine-cheville-elephant-right-grand",
      "2026-12-17-chaine-cheville-boheme-qiqi",
    ]);
    for (const [ref, [test, unit]] of Object.entries(expected)) {
      const it = asItem(ref);
      expect(testCost(it)).toBe(test);
      expect(radarUnitCost(it)!.landedCost).toBeCloseTo(unit, 0);
    }
  });

  it("cordons de lunettes : achat minimal au-dessus du plafond de test", () => {
    const it = asItem("2026-12-17-lot-60-cordons-lunettes-troc118");
    expect(it.verdict).toBe("deconseille");
    expect(it.test_quantity).toBe(it.moq);
    expect(testCost(it)).toBeGreaterThan(3000);
  });
});
