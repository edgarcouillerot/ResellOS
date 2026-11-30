import { describe, expect, it } from "vitest";
import { extractUrl, humanizeSlug, parseProductLink } from "./link";

describe("parseProductLink", () => {
  it("lit le nom et l'identifiant d'un lien Temu", () => {
    const p = parseProductLink("https://www.temu.com/fr/lampe-de-chevet-LED-tactile-g-601099512345678.html?_x_sessn_id=abc&refer_page_name=home");
    expect(p?.site?.name).toBe("Temu");
    expect(p?.title).toBe("Lampe de chevet LED tactile");
    expect(p?.externalId).toBe("601099512345678");
    expect(p?.url).not.toContain("refer_page_name");
  });

  it("lit un lien SHEIN", () => {
    const p = parseProductLink("https://fr.shein.com/Robe-Longue-Fleurie-p-12345678.html");
    expect(p?.site?.key).toBe("shein");
    expect(p?.title).toBe("Robe longue fleurie");
    expect(p?.externalId).toBe("12345678");
  });

  it("lit un lien Amazon", () => {
    const p = parseProductLink("https://www.amazon.fr/Organisateur-Bureau-Bambou/dp/B0ABC12345/ref=sr_1_1");
    expect(p?.title).toBe("Organisateur bureau bambou");
    expect(p?.externalId).toBe("B0ABC12345");
  });

  it("AliExpress : identifiant sans nom (l'adresse n'en contient pas)", () => {
    const p = parseProductLink("https://fr.aliexpress.com/item/1005006123456789.html?spm=a2g0o");
    expect(p?.site?.name).toBe("AliExpress");
    expect(p?.title).toBeNull();
    expect(p?.externalId).toBe("1005006123456789");
    expect(p?.isShortLink).toBe(false);
  });

  it("repère un lien court de partage", () => {
    const p = parseProductLink("Regarde ça ! https://a.aliexpress.com/_mKxyz12 incroyable");
    expect(p?.isShortLink).toBe(true);
    expect(p?.url).toBe("https://a.aliexpress.com/_mKxyz12");
  });

  it("site inconnu : nom tiré du dernier segment", () => {
    const p = parseProductLink("https://boutique.exemple.fr/products/coussin-velours-cotele");
    expect(p?.site).toBeNull();
    expect(p?.title).toBe("Coussin velours cotele");
  });

  it("refuse un texte sans lien", () => {
    expect(parseProductLink("bonjour")).toBeNull();
    expect(extractUrl("rien ici")).toBeNull();
  });
});

describe("humanizeSlug", () => {
  it("ignore les identifiants purs", () => {
    expect(humanizeSlug("1005006123456789")).toBeNull();
  });
});
