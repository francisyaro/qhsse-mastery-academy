import { test, expect } from "@playwright/test";

test.describe("V0.1 public pages and route protection", () => {
  test("public home page renders and links to catalogue", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("QHSSE");
    await page.getByRole("link", { name: "Découvrir le catalogue" }).click();
    await expect(page).toHaveURL(/\/catalogue$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Catalogue");
  });

  test("unauthenticated access to /espace redirects to /connexion", async ({ page }) => {
    await page.goto("/espace");
    await expect(page).toHaveURL(/\/connexion/);
  });

  test("unauthenticated access to /admin redirects to /connexion", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/connexion/);
  });

  test("sign-in and sign-up pages are accessible", async ({ page }) => {
    await page.goto("/connexion");
    await expect(page.getByRole("heading", { name: "Connexion" })).toBeVisible();
    await page.goto("/inscription");
    await expect(page.getByRole("heading", { name: "Créer un compte" })).toBeVisible();
  });
});
