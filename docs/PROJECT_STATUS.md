# État du projet

- **Version actuelle** : V0.1 — Fondations techniques et authentification (code + Supabase staging + tests RLS validés ; en attente du compte Vercel `faso-web` pour déployer la préproduction)
- **Dernière version validée** : V0.0 (`v0.0.0`)
- **Date** : 2026-12-20

## Terminé (V0.1)
- Dépôt GitHub `https://github.com/francisyaro/qhsse-mastery-academy.git` connecté, tag `v0.0.0` et branche `main` poussés.
- Application Next.js 16.5.3 (App Router, Turbopack), React 19.3.1, TypeScript strict, Tailwind CSS 4, mode clair/sombre, ESLint 10, Prettier, Vitest 5, Playwright 1.66.
- Projet Supabase gratuit `qhsse-mastery-academy-staging` créé (`cxizfcmxfzeikkgcylsk`, `eu-west-3`), migration `20261220090000_identity.sql` appliquée, `.env.local` configuré (non versionné).
- Authentification complète, parcours d'accueil, 8 pages publiques, espace apprenant (6 rubriques), administration minimale.
- Tests d'isolation RLS et non-escalade exécutés sur la base Supabase réelle (`scripts/verify-rls.mjs`).

## En cours / blocage unique avant clôture V0.1 (`v0.1.0`)
- **Vercel :** le CLI local est connecté au compte `dsomeehslynx-5982` (équipe `ehs-lynx-afrik`), qui n'a pas accès au scope `faso-web` (`https://vercel.com/faso-web`).
- **CI GitHub Actions :** le modèle est conservé dans `docs/ci.workflow.yml.example` car le jeton GitHub CLI local n'a pas le scope `workflow`.

## Derniers tests (2026-12-20)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (3 fichiers, 9 tests unitaires).
- `npm.cmd run build` : **RÉUSSI** (compilation + routes `/espace/*` et `/admin/*` en rendu dynamique).
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (10/10 assertions : trigger profil, rôle `learner`, isolation `profiles`/`learner_preferences`/`audit_logs`, blocage `user_roles`, `grant_role` et `admin_list_users`).
- `npm.cmd run test:e2e` : **NON EXÉCUTÉ** (navigateurs Playwright non installés).

## Prochaine tâche prioritaire
Connecter le compte Vercel `faso-web` (ou autoriser un autre scope), déployer la préproduction, tester l'authentification sur l'URL réelle, puis poser le tag `v0.1.0` après validation.
