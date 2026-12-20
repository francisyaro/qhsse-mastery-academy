# État du projet

- **Version actuelle** : V0.1 — Fondations techniques et authentification (**livrée en préproduction, en attente de validation utilisateur avant tag `v0.1.0`**)
- **Dernière version validée** : V0.0 (`v0.0.0`)
- **Date** : 2026-12-20

## Terminé (V0.1)
- Dépôt GitHub `https://github.com/francisyaro/qhsse-mastery-academy.git` connecté, tag `v0.0.0` et branche `main` poussés.
- Application Next.js 16.5.3 (App Router, Turbopack), React 19.3.1, TypeScript strict, Tailwind CSS 4, mode clair/sombre, ESLint 10, Prettier, Vitest 5, Playwright 1.66.
- Projet Supabase gratuit `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`, `eu-west-3`), migration `20261220090000_identity.sql` appliquée.
- Projet Vercel `faso-web/qhsse-mastery-academy` créé, variables Preview configurées, déploiement Preview actif : `https://qhsse-mastery-academy-ktbznls15-faso-web.vercel.app`.
- Authentification complète, parcours d'accueil, 8 pages publiques, espace apprenant (6 rubriques), administration minimale.
- Tests d'isolation RLS et non-escalade exécutés sur la base Supabase réelle (`scripts/verify-rls.mjs`).
- Vérification HTTP en préproduction (`/` 200, `/catalogue` 200, `/connexion` 200, `/espace` 307 → `/connexion`, `/admin` 307 → `/connexion`).

## Points d'attention / notes
- La toute première commande `vercel deploy` a automatiquement créé un déploiement Production initial sur `https://qhsse-mastery-academy.vercel.app` (comportement par défaut de Vercel sur un nouveau projet, sans variables Supabase Production). Le déploiement de préproduction officiel avec Supabase connecté est bien le Preview `https://qhsse-mastery-academy-ktbznls15-faso-web.vercel.app`.
- L'équipe Vercel `faso-web` est sur le plan `pro` (équipe déjà existante de l'utilisateur ; aucune dépense supplémentaire ajoutée).
- Pour activer les emails de confirmation sur l'URL Preview, ajouter `https://qhsse-mastery-academy-ktbznls15-faso-web.vercel.app/auth/callback` dans **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs** (et `Site URL`).

## Derniers tests (2026-12-20)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (3 fichiers, 9 tests unitaires).
- `npm.cmd run build` : **RÉUSSI**.
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (10/10 assertions).
- Vérification HTTP Preview Vercel : **RÉUSSIE** (5/5 routes).
- `npm.cmd run test:e2e` (Playwright navigateur) : **NON EXÉCUTÉ** (navigateurs Playwright non installés localement).

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V0.1 → poser le tag Git `v0.1.0` → démarrer V0.2 (3 modules académiques exemplaires + lecteur de cours).
