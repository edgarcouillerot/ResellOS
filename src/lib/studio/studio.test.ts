import { unzipSync, strFromU8 } from "fflate";
import { describe, expect, it } from "vitest";
import { BATCH_2026_11_30 } from "@/data/research/2026-11-30-agent";
import type { RadarItem } from "@/lib/data/types";
import { cutout } from "./cutout";
import { listingText, PLACEHOLDER, productSheet, slugify, zipFolder } from "./export";
import { missingRoles, SLOTS } from "./slots";

/** Image 20×20 : fond beige uni, carré rouge de 8×8 au centre. */
function scene(noisyBorder = false) {
  const w = 20;
  const h = 20;
  const data = new Uint8ClampedArray(new ArrayBuffer(w * h * 4));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const inside = x >= 6 && x < 14 && y >= 6 && y < 14;
      const noise = noisyBorder && (x + y) % 2 === 0;
      data.set(inside ? [200, 20, 20, 255] : noise ? [20, 90, 200, 255] : [240, 232, 220, 255], i);
    }
  }
  return { data, width: w, height: h };
}

describe("détourage", () => {
  it("retire le fond uni et garde le produit intact", () => {
    const src = scene();
    const res = cutout(src, 30, 0);
    expect(res.borderUniformity).toBe(1);
    expect(res.bbox).toEqual({ x: 6, y: 6, w: 8, h: 8 });
    const at = (x: number, y: number) => res.pixels.data[(y * 20 + x) * 4 + 3];
    expect(at(0, 0)).toBe(0);
    expect(at(10, 10)).toBe(255);
    // Couleurs du produit inchangées
    expect(Array.from(res.pixels.data.slice((10 * 20 + 10) * 4, (10 * 20 + 10) * 4 + 3))).toEqual([200, 20, 20]);
    expect(res.removedShare).toBeCloseTo(1 - 64 / 400);
  });

  it("signale un fond non uni", () => {
    expect(cutout(scene(true), 30, 0).borderUniformity).toBeLessThan(0.6);
  });

  it("adoucit le bord sans toucher le cœur du produit", () => {
    const res = cutout(scene(), 30, 1);
    const at = (x: number, y: number) => res.pixels.data[(y * 20 + x) * 4 + 3];
    expect(at(10, 10)).toBe(255);
    expect(at(6, 10)).toBeLessThan(255);
    expect(at(6, 10)).toBeGreaterThan(0);
  });
});

describe("visuels", () => {
  it("propose 8 visuels dans les 3 formats", () => {
    expect(SLOTS).toHaveLength(8);
    expect(new Set(SLOTS.map((s) => s.format))).toEqual(new Set(["1:1", "4:5", "9:16"]));
  });
  it("indique les photos manquantes", () => {
    const acc = SLOTS.find((s) => s.key === "accessoires")!;
    expect(missingRoles(acc, new Set(["principale"]))).toEqual(["accessoire"]);
  });
});

function item(i: number): RadarItem {
  const { supplier_ref: _s, ...it } = BATCH_2026_11_30.items[i];
  void _s;
  return { ...it, id: `r${i}`, run_id: null, supplier_id: null, product_id: null, decision: "a_etudier", created_by: null, created_at: "2026-11-30T00:00:00Z", updated_at: "" };
}

describe("export du dossier produit", () => {
  it("l'annonce reprend titre, description et prix", () => {
    const it0 = item(0);
    const text = listingText(it0, 990);
    expect(text.startsWith(it0.listing.title ?? it0.name)).toBe(true);
    expect(text).toContain("9,90");
  });
  it("signale les champs à compléter à réception", () => {
    expect(PLACEHOLDER.test("Dimensions : [à mesurer à réception]")).toBe(true);
    expect(PLACEHOLDER.test("Dimensions : 10 × 7 cm")).toBe(false);
  });
  it("la fiche distingue consulté / estimé et cite les sources", () => {
    const sheet = productSheet(item(0), null, null);
    expect(sheet).toMatch(/consulté|estimé/);
    expect(sheet).toContain("## Sources");
    expect(sheet).toContain("illustrations de référence");
  });
  it("le ZIP contient les fichiers dans un dossier", async () => {
    const zip = await zipFolder("etui", [
      { path: "fiche.md", content: "# Étui" },
      { path: "visuels/01.jpg", content: new Blob([new Uint8Array([1, 2, 3])]) },
    ]);
    const files = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    expect(Object.keys(files).sort()).toEqual(["etui/fiche.md", "etui/visuels/01.jpg"]);
    expect(strFromU8(files["etui/fiche.md"])).toBe("# Étui");
  });
  it("slugify produit un nom de fichier sûr", () => {
    expect(slugify("Étui à bijoux / voyage")).toBe("etui-a-bijoux-voyage");
  });
});
