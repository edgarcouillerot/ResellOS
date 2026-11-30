import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("téléphone", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1000) > 500, "Parcours spécifique au téléphone");

  test("barre d'onglets, bouton Ajouter et feuille du bas", async ({ page }) => {
    await login(page);
    const nav = page.getByRole("navigation", { name: "Navigation mobile" });
    await expect(nav).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeHidden();
    await nav.getByRole("button", { name: "Ajouter" }).click();
    await page.getByRole("link", { name: "Un produit" }).click();
    await expect(page).toHaveURL("/catalogue/nouveau");
    await nav.getByRole("button", { name: "Plus" }).click();
    await page.getByRole("link", { name: "Rentabilité" }).click();
    await expect(page).toHaveURL("/rentabilite");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("aucun débordement horizontal sur les pages principales", async ({ page }) => {
    await login(page);
    for (const path of ["/", "/catalogue", "/fournisseurs", "/rentabilite", "/depenses", "/journal", "/parametres"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `débordement sur ${path}`).toBeLessThanOrEqual(0);
    }
  });

  test("les champs ont une police ≥ 16 px (pas de zoom iOS)", async ({ page }) => {
    await page.goto("/connexion");
    const size = await page.getByLabel("Adresse e-mail").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
  });
});
