import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("ajout express : un lien suffit, coût et prix visé calculés", async ({ page }) => {
  await login(page);
  // Depuis l'accueil : coller le lien envoie vers l'ajout express pré-rempli
  await page.getByLabel("Lien du produit").fill("https://www.temu.com/fr/lampe-de-chevet-LED-tactile-g-601099512345678.html?refer_page_name=home");
  await page.locator("form").filter({ has: page.getByLabel("Lien du produit") }).getByRole("button", { name: "Ajouter" }).click();
  await expect(page).toHaveURL(/\/catalogue\/nouveau\?lien=/);
  await expect(page.getByText("Temu", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Nom du produit", { exact: true })).toHaveValue("Lampe de chevet LED tactile");
  await page.getByLabel(/Prix d'achat/).fill("6,49");
  await page.getByRole("button", { name: "Ajouter au catalogue" }).click();

  await expect(page.getByRole("heading", { name: "Lampe de chevet LED tactile" })).toBeVisible();
  // Offre retenue chez Temu : 6,49 € + 3 € de douane par défaut (hors UE)
  await expect(page.getByText("Retenue", { exact: true })).toBeVisible();
  const pricing = page.locator("section").filter({ has: page.getByRole("heading", { name: "Rentabilité" }) });
  await expect(pricing.getByText("Coût de revient", { exact: true }).first().locator("..")).toContainText("9,49");
  // Prix visé proposé automatiquement (objectif de marge standard)
  await expect(pricing.getByLabel("Prix de vente envisagé")).not.toHaveValue("");
  // L'adresse enregistrée est nettoyée des paramètres de suivi
  await expect(page.getByText(/Source : https:\/\/www\.temu\.com\/fr\/lampe-de-chevet-LED-tactile-g-601099512345678\.html(?!\?)/)).toBeVisible();
});

test("ajout express : capture lue par l'IA (lecture fictive en mode test)", async ({ page }) => {
  await login(page);
  await page.goto("/catalogue/nouveau");
  await page.locator("#quick-capture").setInputFiles({
    name: "capture.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"),
  });
  await expect(page.getByText("Lu par l'IA : à vérifier")).toBeVisible();
  await expect(page.getByLabel("Nom du produit", { exact: true })).toHaveValue("Produit de démonstration (mode test)");
  await expect(page.getByLabel(/Prix d'achat/)).toHaveValue("3,49");
});
