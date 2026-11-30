import { describe, expect, it } from "vitest";
import { captureToBatch } from "./capture-batch";
import { extractedSchema, parseModelJson, priceToCents, type ExtractedProduct } from "./extract";
import { DECOR_PROMPTS } from "./decor";

const read: ExtractedProduct = {
  name: "Pochette en velours",
  price: 3.49,
  currency: "EUR",
  original_price: 7.99,
  sold: "10K+ vendus",
  rating: "4,7 (2 300 avis)",
  shipping: "Livraison gratuite",
  platform: "Temu",
  characteristics: [{ label: "Matière", value: "Velours" }],
  description: "Pochette zippée.",
};

describe("lecture de capture", () => {
  it("accepte une réponse JSON directe ou dans un texte", () => {
    expect(parseModelJson({ response: '```json\n{"a":1}\n```' })).toEqual({ a: 1 });
    expect(parseModelJson({ response: { a: 2 } })).toEqual({ a: 2 });
    expect(parseModelJson("pas de json")).toBeNull();
  });
  it("valide le schéma attendu", () => {
    expect(extractedSchema.safeParse(read).success).toBe(true);
    expect(extractedSchema.safeParse({ ...read, name: "" }).success).toBe(false);
  });
  it("signale une devise autre que l'euro", () => {
    expect(priceToCents(4.99, "EUR")).toEqual({ cents: 499, warning: null });
    expect(priceToCents(4.99, "USD").warning).toMatch(/USD/);
    expect(priceToCents(null, null).cents).toBeNull();
  });
});

describe("fiche créée depuis une capture", () => {
  const batch = captureToBatch(
    { name: " Pochette en velours ", url: "https://www.temu.com/x.html", platform: "", category: "Accessoires", unitPriceCents: 349, testQuantity: 2, shippingCents: 0, shippingKnown: false, notes: "" },
    read,
    new Date("2026-12-01T10:00:00Z"),
  );
  const item = batch.items[0];
  it("garde les caractéristiques non vérifiées et le prix consulté", () => {
    expect(item.characteristics.every((c) => c.status === "non_verifie")).toBe(true);
    expect(item.price_status).toBe("consulte");
    expect(item.shipping_status).toBe("estime");
    expect(item.name).toBe("Pochette en velours");
    expect(item.supplier_name).toBe("Temu");
  });
  it("trace la source et n'invente pas d'annonce", () => {
    expect(batch.run.trigger).toBe("manuel");
    expect(item.sources[0].url).toBe("https://www.temu.com/x.html");
    expect(item.listing.description).toBe("");
    expect(item.listing.dimensions).toMatch(/à mesurer/);
  });
  it("ignore un lien invalide", () => {
    const b = captureToBatch({ name: "X", url: "temu.com", platform: "", category: "", unitPriceCents: null, testQuantity: 1, shippingCents: 0, shippingKnown: false, notes: "" }, read);
    expect(b.items[0].supplier_url).toBeNull();
    expect(b.items[0].sources).toEqual([]);
  });
});

describe("décors IA", () => {
  it("demandent toujours un décor vide, sans produit ni texte", () => {
    for (const p of Object.values(DECOR_PROMPTS)) expect(p).toMatch(/no objects, no products, no text/);
  });
});
