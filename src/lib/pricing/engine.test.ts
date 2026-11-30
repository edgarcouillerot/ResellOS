import { describe, expect, it } from "vitest";
import {
  breakEvenPrice,
  computeProfit,
  computeUnitCost,
  percentile,
  priceForNetMargin,
  roundUpToNinety,
  salesNeeded,
  scenarioGrid,
  suggestPrices,
  type SaleInputs,
  type TaxInputs,
} from "./engine";

const franchise: TaxInputs = { vatRegime: "franchise", vatRateBp: 2000, socialRateBp: 1230 };
const assujetti: TaxInputs = { vatRegime: "assujetti", vatRateBp: 2000, socialRateBp: 1230 };
const vintedLike: Omit<SaleInputs, "salePrice"> = {
  platformFeeBp: 0,
  platformFeeFixed: 0,
  packaging: 50,
  outboundShipping: 0,
  returnRateBp: 500,
  returnCost: 600,
};

describe("computeUnitCost", () => {
  it("répartit le port et les frais sur la quantité", () => {
    // 4 € l'unité, 10 unités, 5 € de port, 3 € de douane par article, 2 € de frais divers
    const c = computeUnitCost({
      unitPrice: 400,
      quantity: 10,
      inboundShipping: 500,
      customsDutyPerUnit: 300,
      otherSourcingCosts: 200,
    });
    expect(c).toEqual({
      purchase: 400,
      inboundShippingShare: 50,
      customsDuty: 300,
      otherCostsShare: 20,
      landedCost: 770,
    });
  });
  it("arrondit la quote-part au centime", () => {
    const c = computeUnitCost({ unitPrice: 100, quantity: 3, inboundShipping: 100, customsDutyPerUnit: 0, otherSourcingCosts: 0 });
    expect(c.inboundShippingShare).toBe(33);
  });
  it("refuse une quantité nulle ou fractionnaire", () => {
    const base = { unitPrice: 100, inboundShipping: 0, customsDutyPerUnit: 0, otherSourcingCosts: 0 };
    expect(() => computeUnitCost({ ...base, quantity: 0 })).toThrow();
    expect(() => computeUnitCost({ ...base, quantity: 1.5 })).toThrow();
  });
  it("refuse un montant négatif", () => {
    expect(() =>
      computeUnitCost({ unitPrice: -1, quantity: 1, inboundShipping: 0, customsDutyPerUnit: 0, otherSourcingCosts: 0 }),
    ).toThrow();
  });
});

describe("computeProfit", () => {
  it("distingue CA, marge brute et bénéfice net (franchise de TVA)", () => {
    // Vente 20 €, coût 7,70 €, emballage 0,50 €, retours 5 % × 6 € = 0,30 €, URSSAF 12,3 % × 20 € = 2,46 €
    const r = computeProfit(770, { ...vintedLike, salePrice: 2000 }, franchise);
    expect(r.vatCollected).toBe(0);
    expect(r.revenue).toBe(2000);
    expect(r.grossMargin).toBe(1230);
    expect(r.platformFees).toBe(0);
    expect(r.returnProvision).toBe(30);
    expect(r.socialContributions).toBe(246);
    expect(r.netProfit).toBe(1230 - 50 - 30 - 246); // 904
    expect(r.netMarginBp).toBe(4520);
  });

  it("extrait la TVA collectée quand on est assujetti", () => {
    // 24 € TTC → 20 € HT, 4 € de TVA
    const r = computeProfit(770, { ...vintedLike, salePrice: 2400 }, assujetti);
    expect(r.vatCollected).toBe(400);
    expect(r.revenue).toBe(2000);
    expect(r.socialContributions).toBe(246);
  });

  it("applique les frais de plateforme en pourcentage et fixes", () => {
    const r = computeProfit(
      1000,
      { ...vintedLike, salePrice: 3000, platformFeeBp: 500, platformFeeFixed: 70 },
      franchise,
    );
    expect(r.platformFees).toBe(150 + 70);
  });

  it("donne un bénéfice négatif quand on vend à perte", () => {
    const r = computeProfit(1500, { ...vintedLike, salePrice: 1000 }, franchise);
    expect(r.grossMargin).toBe(-500);
    expect(r.netProfit).toBeLessThan(r.grossMargin);
  });

  it("ne compte pas de frais de plateforme sur un prix nul", () => {
    const r = computeProfit(0, { ...vintedLike, salePrice: 0, platformFeeFixed: 70 }, franchise);
    expect(r.platformFees).toBe(0);
    expect(r.netMarginBp).toBe(0);
  });

  // 20 cas calculés à la main, critère de sortie de la phase 1
  const handCases: [string, number, Partial<SaleInputs> & { salePrice: number }, TaxInputs, number][] = [
    ["vente simple", 500, { salePrice: 1000 }, franchise, 1000 - 500 - 50 - 30 - 123],
    ["sans URSSAF", 500, { salePrice: 1000 }, { ...franchise, socialRateBp: 0 }, 1000 - 500 - 50 - 30],
    ["sans retours", 500, { salePrice: 1000, returnRateBp: 0 }, franchise, 1000 - 500 - 50 - 123],
    ["port à notre charge", 500, { salePrice: 1500, outboundShipping: 400 }, franchise, 1500 - 500 - 50 - 400 - 30 - 185],
    ["frais 5 %", 500, { salePrice: 1000, platformFeeBp: 500 }, franchise, 1000 - 500 - 50 - 50 - 30 - 123],
    ["frais fixes 0,70 €", 500, { salePrice: 1000, platformFeeFixed: 70 }, franchise, 1000 - 500 - 70 - 50 - 30 - 123],
    ["retours 10 %", 500, { salePrice: 1000, returnRateBp: 1000 }, franchise, 1000 - 500 - 50 - 60 - 123],
    ["retour coûteux", 500, { salePrice: 1000, returnCost: 1500 }, franchise, 1000 - 500 - 50 - 75 - 123],
    ["sans emballage", 500, { salePrice: 1000, packaging: 0 }, franchise, 1000 - 500 - 30 - 123],
    ["coût nul", 0, { salePrice: 1000 }, franchise, 1000 - 50 - 30 - 123],
    ["prix élevé", 2000, { salePrice: 9990 }, franchise, 9990 - 2000 - 50 - 30 - 1229],
    ["TVA 20 %", 500, { salePrice: 1200 }, assujetti, 1000 - 500 - 50 - 30 - 123],
    ["TVA 5,5 %", 500, { salePrice: 1055 }, { ...assujetti, vatRateBp: 550 }, 1000 - 500 - 50 - 30 - 123],
    ["TVA + frais %", 500, { salePrice: 1200, platformFeeBp: 500 }, assujetti, 1000 - 500 - 60 - 50 - 30 - 123],
    ["URSSAF 6 %", 500, { salePrice: 1000 }, { ...franchise, socialRateBp: 600 }, 1000 - 500 - 50 - 30 - 60],
    ["arrondi URSSAF", 500, { salePrice: 999 }, franchise, 999 - 500 - 50 - 30 - 123],
    ["arrondi frais", 500, { salePrice: 999, platformFeeBp: 500 }, franchise, 999 - 500 - 50 - 50 - 30 - 123],
    ["perte", 1500, { salePrice: 1000 }, franchise, 1000 - 1500 - 50 - 30 - 123],
    ["tout à zéro sauf prix", 0, { salePrice: 1000, packaging: 0, returnRateBp: 0 }, { ...franchise, socialRateBp: 0 }, 1000],
    ["cumul complet", 770, { salePrice: 2490, platformFeeBp: 500, platformFeeFixed: 70, outboundShipping: 300 }, franchise, 2490 - 770 - 125 - 70 - 50 - 300 - 30 - 306],
  ];
  it.each(handCases)("cas manuel : %s", (_name, cost, sale, tax, expected) => {
    const r = computeProfit(cost, { ...vintedLike, ...sale }, tax);
    expect(r.netProfit).toBe(expected);
  });
});

describe("seuils et prix cibles", () => {
  it("trouve le plus petit prix sans perte", () => {
    const p = breakEvenPrice(770, vintedLike, franchise)!;
    expect(computeProfit(770, { ...vintedLike, salePrice: p }, franchise).netProfit).toBeGreaterThanOrEqual(0);
    expect(computeProfit(770, { ...vintedLike, salePrice: p - 1 }, franchise).netProfit).toBeLessThan(0);
    // (770 + 50 + 30) / (1 − 0,123) ≈ 969,2 ; à 9,69 € l'URSSAF arrondie (1,19 €) donne exactement 0
    expect(p).toBe(969);
  });

  it("renvoie null si les frais cumulés empêchent toute rentabilité", () => {
    const p = breakEvenPrice(100, { ...vintedLike, platformFeeBp: 9000 }, franchise);
    expect(p).toBeNull();
  });

  it("atteint une marge nette cible", () => {
    const p = priceForNetMargin(770, vintedLike, franchise, 3000)!;
    const r = computeProfit(770, { ...vintedLike, salePrice: p }, franchise);
    expect(r.netMarginBp).toBeGreaterThanOrEqual(3000);
    const below = computeProfit(770, { ...vintedLike, salePrice: p - 1 }, franchise);
    expect(below.netMarginBp).toBeLessThan(3000);
  });

  it("calcule le nombre de ventes nécessaires", () => {
    expect(salesNeeded(10000, 904)).toBe(12);
    expect(salesNeeded(0, 904)).toBe(0);
    expect(salesNeeded(10000, 0)).toBeNull();
    expect(salesNeeded(10000, -5)).toBeNull();
  });

  it("arrondit à ,90", () => {
    expect(roundUpToNinety(1234)).toBe(1290);
    expect(roundUpToNinety(1290)).toBe(1290);
    expect(roundUpToNinety(1291)).toBe(1390);
  });
});

describe("suggestPrices", () => {
  it("utilise les percentiles du marché avec au moins 3 relevés", () => {
    const s = suggestPrices(770, vintedLike, franchise, [1500, 2000, 2500, 3000, 3500]);
    expect(s.map((x) => x.price)).toEqual([2000, 2500, 3000]);
    expect(s.every((x) => x.basis === "marche")).toBe(true);
  });

  it("ne descend jamais sous le seuil de rentabilité", () => {
    const s = suggestPrices(770, vintedLike, franchise, [300, 400, 500]);
    expect(s.every((x) => x.price >= 969)).toBe(true);
    expect(s[0].rationale).toContain("seuil");
  });

  it("bascule sur les objectifs de marge sans données de marché", () => {
    const s = suggestPrices(770, vintedLike, franchise, [2000]);
    expect(s).toHaveLength(3);
    expect(s.every((x) => x.basis === "objectif")).toBe(true);
    expect(s[0].price).toBeLessThan(s[1].price);
    expect(s[1].price).toBeLessThan(s[2].price);
    expect(s.every((x) => x.price % 100 === 90)).toBe(true);
    expect(s[0].rationale).toContain("il en faut 3");
  });

  it("percentile interpole linéairement", () => {
    expect(percentile([100, 200], 50)).toBe(150);
    expect(percentile([100], 75)).toBe(100);
  });
});

describe("scenarioGrid", () => {
  it("croise prix et taux de retour", () => {
    const rest = {
      platformFeeBp: vintedLike.platformFeeBp,
      platformFeeFixed: vintedLike.platformFeeFixed,
      packaging: vintedLike.packaging,
      outboundShipping: vintedLike.outboundShipping,
      returnCost: vintedLike.returnCost,
    };
    const g = scenarioGrid(770, rest, franchise, [1500, 2000], [0, 1000]);
    expect(g).toHaveLength(4);
    expect(g[0].profit.netProfit).toBeGreaterThan(g[1].profit.netProfit);
  });
});
