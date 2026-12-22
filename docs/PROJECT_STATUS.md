# État du projet

- **Version actuelle** : V1.0 — Parcours Licence 1 complet (**livrée en préproduction, en attente de validation utilisateur avant tag `v1.0.0`**)
- **Dernière version validée** : V0.5 (`v0.5.0`)
- **Date** : 2026-12-22

## Terminé (V1.0)
- Tag `v0.5.0` posé et poussé sur GitHub.
- Migration SQL `20261222130000_level1_exams_and_certificates.sql` appliquée sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`).
- **Parcours Niveau 1 intégralement disponible** : 2 semestres (`N1-S1`, `N1-S2`), 6 unités d'enseignement (`UE01` à `UE06`), **15 modules publiés** (`QHSSE-101` à `QHSSE-115`), 16 références institutionnelles vérifiables, 41 questions objectives sourcées, 15 examens de modules, 2 examens semestriels (`EXAM-N1-S1`, `EXAM-N1-S2`), 1 examen final de niveau (`EXAM-N1-FINAL`) et le **Certificat interne de réussite — Niveau 1** (PDF + QR code vérifiable publiquement).

## Derniers tests (2026-12-22)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (8 fichiers, 20 tests).
- `npm.cmd run build` : **RÉUSSI**.
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (5/5 assertions V1.0 : 15 modules publiés, blocage avant `EXAM-N1-FINAL`, réussite serveur 12/12, émission idempotente `QMA-N1-...`, vérification anonyme).
- `npm.cmd run test:e2e` (Playwright dans Google Chrome réel contre build prod + Supabase staging) : **RÉUSSI (6/6 en 44,6 s)** — pages publiques, redirections `/espace` & `/admin`, catalogue 15 modules, connexion, onboarding 38 h / 2 400 h, lecteur + notes + favoris + marquage lu, tuteur RAG vérifié, révisions SM-2, planificateur 72 sem., blocage `/admin`, évaluation + correction serveur, résultats et passeport.

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V1.0 → poser le tag `v1.0.0` → ouvrir **V2.0 (Parcours Licence 2 & Licence 3 + Ateliers professionnels numériques)** selon la feuille de route.
