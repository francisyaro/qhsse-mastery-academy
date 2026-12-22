# État du projet

- **Version actuelle** : V0.2 — Premiers enseignements académiques (**livrée en préproduction, en attente de validation utilisateur avant tag `v0.2.0`**)
- **Dernière version validée** : V0.1 (`v0.1.0`)
- **Date** : 2026-12-22

## Terminé (V0.2)
- Tag `v0.1.0` posé et poussé sur GitHub.
- Migration SQL `20261222090000_curriculum_and_learning.sql` appliquée sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`).
- Trois modules académiques exemplaires rédigés, validés par Zod et peuplés en base (`scripts/seed-v02.ts`) :
  - `QHSSE-101` (8 chapitres), `QHSSE-102` (10 chapitres), `QHSSE-103` (10 chapitres) — soit 28 chapitres/segments, 10 références institutionnelles vérifiables (OIT, OMS, NIOSH, INRS, EU-OSHA, ISO citées sans reproduction), 12 termes bilingues au glossaire.
- Catalogue dynamique (`/catalogue`), inscription et suivi (`/espace/formations`), tableau de bord avec reprise de lecture (`/espace`), lecteur de cours confortable (`/espace/formations/[moduleCode]/[segmentCode]`), notes personnelles, favoris, glossaire (`/espace/glossaire`), bibliographie et administration des contenus (`/admin/contenus`).

## Derniers tests (2026-12-22)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (4 fichiers, 11 tests unitaires dont validation Zod des 3 modules et 28 chapitres).
- `npm.cmd run build` : **RÉUSSI**.
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (11/11 assertions V0.1 + V0.2).
- `npm.cmd run test:e2e` (Playwright navigateur) : **NON EXÉCUTÉ** (navigateurs Playwright non installés).

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V0.2 → poser le tag `v0.2.0` → démarrer V0.3 (moteur d'évaluation objectif côté serveur, banques de questions pour QHSSE-101/102/103, correction détaillée, remédiation et déblocage conditionnel).
