import { expect, type Page } from "@playwright/test";

export async function login(page: Page, account: 1 | 2 = 1) {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(`associe${account}@resellos.test`);
  await page.getByLabel("Mot de passe").fill("motdepasse-test");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByText("Mode test")).toBeVisible();
}

export async function createProduct(page: Page, title: string) {
  await page.goto("/catalogue/nouveau");
  await page.getByLabel("Lien ou nom du produit").fill(title);
  await expect(page.getByLabel("Nom du produit", { exact: true })).toHaveValue(title);
  await page.getByRole("button", { name: "Ajouter au catalogue" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
}
