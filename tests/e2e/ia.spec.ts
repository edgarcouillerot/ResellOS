import path from "node:path";
import { expect, test } from "@playwright/test";
import { login } from "./helpers";

const photo = path.join(__dirname, "fixtures", "produit-test.jpg");

test("import d'un produit depuis une capture, puis décor IA", async ({ page }) => {
  await login(page);
  await page.goto("/radar");
  await page.getByRole("button", { name: "Importer une capture" }).click();
  await page.locator("#capture-file").setInputFiles(photo);
  await expect(page.getByText("Lu par l'IA : à vérifier")).toBeVisible();
  await expect(page.getByLabel("Nom")).toHaveValue("Produit de démonstration (mode test)");
  await page.getByLabel("Lien de la fiche").fill("https://www.temu.com/exemple.html");
  await page.getByRole("button", { name: "Ajouter au radar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Produit de démonstration (mode test)" })).toBeVisible();
  await expect(page.getByText("Non vérifié").first()).toBeVisible();

  // Décor IA (simulé en mode test) puis visuels
  await page.locator("#ref-file").setInputFiles(photo);
  await expect(page.getByText("Photo ajoutée")).toBeVisible();
  await page.getByRole("button", { name: "Nouveau décor IA" }).click();
  await expect(page.getByText("Décor généré")).toBeVisible();
  await expect(page.locator("#decor")).not.toHaveValue("permanent");
  await page.getByRole("button", { name: "Générer les visuels" }).click();
  await expect(page.getByRole("button", { name: "Garder" }).first()).toBeVisible({ timeout: 30_000 });
});
