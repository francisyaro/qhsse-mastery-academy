# État du projet

- **Version actuelle** : V0.1 — Fondations techniques et authentification (code prêt, en attente de configuration Supabase/Vercel pour recette en préproduction)
- **Dernière version validée** : V0.0 (`v0.0.0`)
- **Date** : 2026-12-20

## Terminé (V0.1 — code local)
- Initialisation Next.js 16.5.3 (App Router, Turbopack), React 19.3.1, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind CSS 4, Lucide, next-themes, Zod 4, React Hook Form.
- Outillage qualité : ESLint 10, Prettier, Vitest 5, Playwright 1.66, CI GitHub Actions (`.github/workflows/ci.yml`).
- Migration SQL `supabase/migrations/20261220090000_identity.sql` (7 tables, RLS sur toutes les tables, trigger `handle_new_user`, fonctions `security definer` pour rôles, liste admin et journal d'audit) + script manuel `supabase/manual/bootstrap_super_admin.sql`.
- Clients Supabase (`server.ts`, `client.ts`, `admin.ts` server-only) et `src/proxy.ts` (protection `/espace` et `/admin`).
- Authentification complète : inscription, vérification email, connexion, déconnexion, réinitialisation mot de passe, suppression de compte, Google OAuth (derrière flag), callback `/auth/callback`.
- Parcours d'accueil (`/espace/accueil`) : niveau académique, expérience, connaissances, objectifs, domaines, disponibilité hebdomadaire (configurable, ex. 38 h / 2 400 h), langue, qualifications visées, date cible.
- 8 pages publiques (`/`, `/academie`, `/catalogue`, `/methode`, `/certificats`, `/contact`, `/confidentialite`, `/conditions-utilisation`).
- Espace apprenant (6 rubriques : tableau de bord, profil, formations, résultats, certificats, paramètres) avec états vides explicites.
- Administration minimale (`/admin`, `/admin/utilisateurs`, `/admin/journal`) protégée côté serveur + gestion des rôles réservée à `super_admin`.

## En cours / restant avant clôture V0.1 (`v0.1.0`)
- Création et connexion du projet Supabase (dev/staging) + application de la migration `20261220090000_identity.sql`.
- Liaison et déploiement en préproduction sur Vercel (`https://vercel.com/faso-web`) avec variables d'environnement.
- Recette des parcours d'authentification et d'isolation RLS sur l'URL réelle de préproduction.
- Exécution des tests E2E Playwright (non exécutés localement car navigateurs Playwright non installés).

## Derniers tests (2026-12-20)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (3 fichiers, 9 tests unitaires).
- `npm.cmd run build` : **RÉUSSI** (compilation + génération des pages).
- `npm.cmd run test:e2e` : **NON EXÉCUTÉ** (navigateurs Playwright non téléchargés ; à lancer après connexion Supabase/préprod).
- Tests d'isolation RLS sur base réelle : **NON EXÉCUTÉS** (aucun projet Supabase connecté pour l'instant).

## Prochaine tâche prioritaire
Connecter le projet Supabase (appliquer la migration SQL) et déployer la préproduction sur Vercel (`faso-web`), puis tester tous les parcours d'authentification et l'isolation RLS avant validation et tag `v0.1.0`.
