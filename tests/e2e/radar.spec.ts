import path from "node:path";
import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("Product Radar", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto("/radar");
    await page.getByRole("button", { name: "Ajouter au radar" }).click();
    await expect(page.getByText("fiches ajoutées au radar")).toBeVisible();
  });

  test("fiches, prix, annonce, historique", async ({ page }) => {
    await expect(page.getByRole("listitem")).toHaveCount(6);
    await page.getByRole("tab", { name: /Déconseillés/ }).click();
    await expect(page.getByRole("listitem")).toHaveCount(3);
    await page.getByRole("tab", { name: "Tous" }).click();

    await page.getByRole("link", { name: /Étui à bijoux/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Étui à bijoux/ })).toBeVisible();
    await expect(page.getByText("Coût de revient unitaire")).toBeVisible();
    await expect(page.getByText("Bénéfice net").first()).toBeVisible();

    // Prix saisi à la main
    await page.getByLabel("Prix choisi à la main").fill("12,50");
    await page.getByRole("button", { name: "Enregistrer le prix" }).click();
    await expect(page.getByText("Détail à 12,50")).toBeVisible();
    await page.getByRole("button", { name: "Revenir au prix recommandé" }).click();
    await expect(page.getByText("(prix recommandé)")).toBeVisible();

    // Listing Studio
    await expect(page.getByRole("textbox", { name: "Titre" })).not.toHaveValue("");
    await expect(page.getByRole("button", { name: "Annonce complète" })).toBeVisible();

    // Export du dossier
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Exporter le dossier" }).click();
    expect((await download).suggestedFilename()).toMatch(/\.zip$/);

    await page.goto("/radar/historique");
    await expect(page.getByText(/Partielle/)).toBeVisible();
    await expect(page.getByText(/sources vérifiées/)).toBeVisible();
  });

  test("Photo Studio : détourage et visuels", async ({ page }) => {
    await page.getByRole("link", { name: /Étui à bijoux/ }).click();
    await page.locator("#ref-file").setInputFiles(path.join(__dirname, "fixtures", "produit-test.jpg"));
    await expect(page.getByText("Photo ajoutée")).toBeVisible();

    await page.getByRole("button", { name: "Vérifier le détourage" }).click();
    await expect(page.getByText(/Fond uni détecté/)).toBeVisible();

    await page.getByRole("button", { name: "Générer les visuels" }).click();
    await expect(page.getByText("Aperçus non enregistrés")).toBeVisible({ timeout: 30_000 });
    // Avec une seule vue principale : présentation, situation, détails, fonctionnalités, vertical
    await expect(page.getByRole("button", { name: "Garder" })).toHaveCount(5);
    await page.getByRole("button", { name: "Garder" }).first().click();
    await expect(page.getByText("Visuel enregistré")).toBeVisible();
    await expect(page.getByRole("button", { name: "Mettre en favori" }).or(page.getByRole("button", { name: "Retirer des favoris" }))).toHaveCount(1);
  });
});
