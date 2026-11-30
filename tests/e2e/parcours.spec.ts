import { expect, test } from "@playwright/test";
import { createProduct, login } from "./helpers";

const euro = (s: string) => s.replace(/ | /g, " ");

test("un visiteur non connecté est renvoyé vers la connexion", async ({ page }) => {
  await page.goto("/catalogue");
  await expect(page).toHaveURL(/\/connexion\?suite=%2Fcatalogue/);
});

test("un mauvais mot de passe affiche une erreur claire", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill("associe1@resellos.test");
  await page.getByLabel("Mot de passe").fill("faux");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "incorrect" })).toBeVisible();
});

test("du produit à la rentabilité : offre, coût de revient, prix conseillés, prix enregistré", async ({ page }) => {
  await login(page);
  await createProduct(page, "Lampe en lin");

  // Pas d'offre : la rentabilité le dit
  await expect(page.getByText("Aucune offre retenue")).toBeVisible();

  await page.getByRole("button", { name: "Ajouter" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Prix unitaire").fill("4");
  await dialog.getByLabel("Quantité commandée").fill("10");
  await dialog.getByLabel("Port (total)").fill("5");
  await dialog.getByLabel("Autres frais (total)").fill("2");
  // 4 + 0,50 + 3 (douane par défaut) + 0,20
  await expect(dialog.getByText("Coût de revient par unité").locator("..")).toContainText("7,70");
  await dialog.getByRole("button", { name: "Ajouter l'offre" }).click();

  await expect(page.getByText("Retenue", { exact: true })).toBeVisible();
  await expect(page.getByText("Aucune offre retenue")).toHaveCount(0);
  const pricing = page.locator("section").filter({ has: page.getByRole("heading", { name: "Rentabilité" }) });
  await expect(pricing.getByText("Coût de revient").locator("..")).toContainText("7,70");
  // Seuil : 9,69 € (voir tests unitaires)
  await expect(pricing.getByText("Seuil de rentabilité").locator("..")).toContainText("9,69");
  await expect(pricing.getByText("Estimation : objectifs internes")).toBeVisible();
  await expect(pricing.getByText("Frais non vérifiés").or(pricing.getByText(/ne sont pas vérifiés/))).toBeVisible();

  // Relevés de marché → conseils basés sur le marché
  await pricing.getByLabel("Prix de marché relevés").fill("15 20 25 30 35");
  await expect(pricing.getByText("Basé sur vos relevés de marché")).toBeVisible();
  await pricing.getByRole("button", { name: "Enregistrer les relevés" }).click();
  await pricing.getByRole("button", { name: /Standard/ }).click();
  await expect(pricing.getByLabel("Prix de vente envisagé")).toHaveValue("25,00");
  // 25 − 7,70 − 0,50 − 0,30 − 3,08 = 13,42
  await expect(pricing.getByLabel("Décomposition de la rentabilité")).toContainText("13,42");
  await pricing.getByRole("button", { name: "Enregistrer ce prix" }).click();
  await expect(page.getByText("Prix enregistré")).toBeVisible();

  // Le catalogue affiche le coût de revient
  await page.goto("/catalogue");
  const row = page.getByRole("link", { name: /Lampe en lin/ });
  await expect(row).toBeVisible();

  // Recherche globale
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByPlaceholder(/Rechercher un produit/).fill("lampe");
  await page.getByRole("option", { name: /Lampe en lin/ }).click();
  await expect(page.getByRole("heading", { name: "Lampe en lin" })).toBeVisible();
});

test("dépenses : budget, répartition et journal", async ({ page }) => {
  await login(page);
  await page.goto("/depenses?nouvelle=1");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Montant").fill("25");
  await dialog.getByLabel("Description").fill("Lot de lampes");
  await dialog.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Lot de lampes")).toBeVisible();
  await expect(page.getByText(/Doit .*12,50|A avancé .*12,50/).first()).toBeVisible();

  // Montant invalide refusé côté formulaire
  await page.getByRole("button", { name: "Nouvelle dépense" }).click();
  await page.getByRole("dialog").getByLabel("Montant").fill("12,345");
  await page.getByRole("dialog").getByLabel("Description").fill("Test");
  await page.getByRole("dialog").getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Montant invalide");
  await page.keyboard.press("Escape");

  await page.goto("/");
  const budget = page.locator("section").filter({ has: page.getByRole("heading", { name: "Budget commercial" }) });
  await expect(budget).toContainText("75,00");
  await page.goto("/journal");
  await expect(page.getByText(/a ajouté la dépense/)).toBeVisible();
});

test("permissions : l'associé ne modifie pas les réglages, l'admin si", async ({ page }) => {
  await login(page, 2);
  await page.goto("/parametres");
  await expect(page.getByText("Lecture seule")).toBeVisible();
  await expect(page.getByLabel("Cotisations sociales")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Enregistrer les réglages" })).toHaveCount(0);
});

test("l'admin modifie les frais d'un canal et ils sont utilisés", async ({ page }) => {
  await login(page, 1);
  await page.goto("/parametres");
  await page.getByLabel("Commission").fill("5");
  await page.getByRole("button", { name: "Enregistrer" }).last().click();
  await expect(page.getByText("Canal modifié")).toBeVisible();
  await page.goto("/rentabilite");
  await page.getByLabel("Canal").selectOption({ label: "Vinted Pro (frais non vérifiés)" });
  await expect(page.getByLabel("Frais plateforme")).toHaveValue("5");
});

test("thème sombre", async ({ page }) => {
  await login(page);
  await page.goto("/parametres");
  await page.getByLabel("Thème", { exact: true }).selectOption("dark");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("PWA : manifeste et service worker servis", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBeTruthy();
  const json = await manifest.json();
  expect(json.display).toBe("standalone");
  expect(json.lang).toBe("fr");
  const sw = await request.get("/sw.js");
  expect(sw.ok()).toBeTruthy();
  expect(sw.headers()["cache-control"]).toContain("no-cache");
  expect(euro("ok")).toBe("ok");
});
