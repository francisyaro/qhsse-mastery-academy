# État du projet

- **Version actuelle** : V0.3 — Évaluations et corrections automatiques (**livrée en préproduction, en attente de validation utilisateur avant tag `v0.3.0`**)
- **Dernière version validée** : V0.2 (`v0.2.0`)
- **Date** : 2026-12-22

## Terminé (V0.3)
- Tag `v0.2.0` posé et poussé sur GitHub.
- Migration SQL `20261222100000_assessments.sql` appliquée sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`).
- 3 banques de questions (26 questions sourcées couvrant 9 types objectifs) et 6 évaluations opérationnelles (examens finaux + évaluations de segments pour `QHSSE-101`, `QHSSE-102`, `QHSSE-103`) peuplées via `scripts/seed-v03.ts`.
- Moteur 100 % côté serveur indépendant de l'IA : `question_answer_keys` isolée par RLS, sélection aléatoire priorisant les questions non vues, verrou anti double-soumission, remédiation automatique en cas d'échec, marquage `mastered` en cas de réussite sur un segment.
- Pages `/espace/evaluations/[assessmentCode]`, `/espace/evaluations/[assessmentCode]/tentative/[attemptId]`, `/espace/resultats` (statistiques + historique) et cartes d'évaluation intégrées aux pages modules.

## Derniers tests (2026-12-22)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur).
- `npm.cmd run test` : **RÉUSSI** (5 fichiers, 13 tests).
- `npm.cmd run build` : **RÉUSSI**.
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (9/9 assertions de sécurité V0.3 : clés inaccessibles, isolation tentatives A/B, notation serveur, remédiation, blocage double-soumission et anti-falsification).
- `npm.cmd run test:e2e` (Playwright navigateur) : **NON EXÉCUTÉ** (navigateurs Playwright non installés).

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V0.3 → poser le tag `v0.3.0` → démarrer V0.4 (référentiel de compétences, certificats internes PDF + QR code vérifiables publiquement, passeport de compétences).
