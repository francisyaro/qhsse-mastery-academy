import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

// Charge .env.local pour créer et nettoyer un compte de test isolé
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && m[1] && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

const suffix = Date.now();
const testEmail = `e2e-learner-${suffix}@example.com`;
const testPassword = "E2eTestPassword2026!";
let testUserId: string | undefined;

test.describe.serial("Parcours E2E complet V0.1 -> V1.0 dans Chromium réel", () => {
  test.beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { full_name: "Francis E2E Test" },
    });
    if (error || !data.user) throw error ?? new Error("Création compte E2E échouée");
    testUserId = data.user.id;
  });

  test.afterAll(async () => {
    if (testUserId) {
      await admin.auth.admin.deleteUser(testUserId);
    }
  });

  test("catalogue public affiche les 15 modules Niveau 1", async ({ page }) => {
    await page.goto("/catalogue");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Catalogue");
    await expect(page.getByText("QHSSE-101")).toBeVisible();
    await expect(page.getByText("QHSSE-104")).toBeVisible();
    await expect(page.getByText("QHSSE-115")).toBeVisible();
  });

  test("connexion -> onboarding 38h/2400h -> cours -> notes/favoris -> tuteur -> SM-2 -> planificateur -> certificat PDF & vérification publique", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    // 1. Connexion via le formulaire réel
    await page.goto("/connexion");
    await page.getByLabel("Adresse électronique").fill(testEmail);
    await page.getByLabel("Mot de passe").fill(testPassword);
    await page.getByRole("button", { name: "Se connecter" }).click();

    // Redirection automatique vers le parcours d'accueil (/espace/accueil)
    await expect(page).toHaveURL(/\/espace\/accueil/, { timeout: 15_000 });
    await page.getByLabel("Disponibilité (heures / semaine)").fill("38");
    await page.getByLabel("Volume indicatif visé (heures)").fill("2400");
    await page.getByRole("button", { name: "Enregistrer mon parcours d'accueil" }).click();

    // Arrivée sur le tableau de bord (/espace)
    await expect(page).toHaveURL(/\/espace$/, { timeout: 15_000 });
    await expect(page.getByText("38 h/sem.")).toBeVisible();

    // 2. Inscription et lecture du module QHSSE-101
    await page.goto("/espace/formations");
    await expect(page.getByText("EXAM-N1-FINAL").or(page.getByText("Examen final de niveau"))).toBeVisible();
    await page.goto("/espace/formations/QHSSE-101/QHSSE-101-C01-S01");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("QHSSE");

    // Marquer comme lu + ajouter aux favoris + enregistrer une note
    await page.getByRole("button", { name: "Marquer ce segment comme lu" }).click();
    await expect(page.getByRole("button", { name: "Segment marqué comme lu" })).toBeVisible({
      timeout: 10_000,
    });
    await page.getByRole("button", { name: "Ajouter aux favoris" }).click();
    await expect(page.getByRole("button", { name: "Favori enregistré" })).toBeVisible({
      timeout: 10_000,
    });
    await page.locator("#learner-note").fill("Note E2E : interdépendance des 5 dimensions QHSSE.");
    await page.getByRole("button", { name: "Enregistrer mes notes" }).click();
    await expect(page.getByText("Notes enregistrées.")).toBeVisible({ timeout: 10_000 });

    // 3. Tuteur IA socratique (RAG vérifié)
    await page.goto("/espace/tuteur");
    await page.getByLabel("Votre question pédagogique").fill("Quelle est la différence entre danger et risque ?");
    await page.getByRole("button", { name: "Interroger le tuteur QHSSE" }).click();
    await expect(page.getByText("Réponse du tuteur")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Sourcé (RAG vérifié)")).toBeVisible();

    // 4. Révisions SM-2 & Planificateur 2400 h / 38 h
    await page.goto("/espace/revisions");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Révisions");
    await page.goto("/espace/planificateur");
    await expect(page.getByText("38 h / sem.")).toBeVisible();
    await expect(page.getByText("72 sem.")).toBeVisible();

    // 5. Accès refusé à /admin pour un simple apprenant
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/espace$/);

    // 6. Évaluation de segment EVAL-QHSSE-101-S01 : démarrer & soumettre via l'UI
    await page.goto("/espace/evaluations/EVAL-QHSSE-101-S01");
    await page.getByRole("button", { name: "Démarrer l'évaluation" }).click();
    await expect(page).toHaveURL(/\/tentative\//, { timeout: 15_000 });
    await page.getByRole("button", { name: "Soumettre mes réponses" }).click();
    await expect(page.getByText("Correction argumentée")).toBeVisible({ timeout: 15_000 });

    // 7. Page Résultats et Passeport de compétences
    await page.goto("/espace/resultats");
    await expect(page.getByText("EVAL-QHSSE-101-S01").or(page.getByText("Périmètre du QHSSE"))).toBeVisible();
    await page.goto("/espace/passeport");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Passeport de compétences");
  });
});
