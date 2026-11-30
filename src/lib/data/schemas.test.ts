import { describe, expect, it } from "vitest";
import { eurosField, expenseFormSchema, parseMarketPrices, percentToBp } from "./schemas";

describe("eurosField", () => {
  it("refuse proprement un montant à trois décimales", () => {
    const r = eurosField({ required: true }).safeParse("12,345");
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toContain("invalide");
  });
  it("exige un montant si requis", () => {
    expect(eurosField({ required: true }).safeParse("").success).toBe(false);
    expect(eurosField().safeParse("").success).toBe(true);
  });
  it("applique le minimum", () => {
    expect(eurosField({ min: 1 }).safeParse("0").success).toBe(false);
    expect(eurosField({ min: 1 }).safeParse("0,01").success).toBe(true);
  });
});

describe("expenseFormSchema", () => {
  it("valide une dépense complète", () => {
    const r = expenseFormSchema.safeParse({
      spent_on: "2026-11-30",
      amount: "25",
      category: "achat_marchandise",
      description: "Lot",
      paid_by: "x",
      product_id: "",
    });
    expect(r.success).toBe(true);
  });
});

describe("parseMarketPrices", () => {
  it("sépare valeurs valides et invalides", () => {
    expect(parseMarketPrices("12,50 15 abc 0 18.9")).toEqual({ cents: [1250, 1500, 1890], invalid: ["abc", "0"] });
  });
});

describe("percentToBp", () => {
  it("convertit les pourcentages saisis", () => {
    expect(percentToBp("12,3")).toBe(1230);
    expect(percentToBp("")).toBe(0);
  });
});
