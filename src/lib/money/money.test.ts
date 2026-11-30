import { describe, expect, it } from "vitest";
import { applyRateBp, eurosToCents, formatCents, roundCents } from ".";

describe("roundCents", () => {
  it("arrondit au demi supérieur", () => {
    expect(roundCents(100.5)).toBe(101);
    expect(roundCents(100.4999999999)).toBe(101); // erreur binaire corrigée
    expect(roundCents(100.49)).toBe(100);
    expect(roundCents(-100.5)).toBe(-101);
  });
});

describe("eurosToCents", () => {
  it("accepte la virgule, le point, les espaces et le symbole €", () => {
    expect(eurosToCents("12,34")).toBe(1234);
    expect(eurosToCents("12.3")).toBe(1230);
    expect(eurosToCents("1 234,50 €")).toBe(123450);
    expect(eurosToCents("0,05")).toBe(5);
    expect(eurosToCents("")).toBe(0);
    expect(eurosToCents(1.005)).toBe(101);
  });
  it("refuse les saisies invalides", () => {
    expect(() => eurosToCents("12,345")).toThrow();
    expect(() => eurosToCents("abc")).toThrow();
  });
});

describe("applyRateBp", () => {
  it("applique un taux en points de base", () => {
    expect(applyRateBp(1000, 1230)).toBe(123);
    expect(applyRateBp(999, 500)).toBe(50); // 49,95 → 50
  });
});

describe("formatCents", () => {
  it("formate en euros français", () => {
    expect(formatCents(123450).replace(/\s/g, " ")).toBe("1 234,50 €");
  });
});
