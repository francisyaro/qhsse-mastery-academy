# État du projet

- **Version actuelle** : V2.4 — Parcours Licence 2 & Licence 3 + Ateliers professionnels numériques (**livrée en préproduction, en attente de validation utilisateur avant tag `v2.4.0`**)
- **Dernière version validée** : V1.0 (`v1.0.0`)
- **Date** : 2026-12-22

## Terminé (V2.1–V2.4)
- Tag `v1.0.0` posé et poussé sur GitHub.
- Migration SQL `20261222150000_workshops_and_v2.sql` appliquée sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`).
- **27 modules publiés** au total : 15 Niveau 1 + 6 Niveau 2 Technicien QHSSE (`QHSSE-201`..`QHSSE-206`) + 6 Niveau 3 Chargé QHSSE (`QHSSE-301`..`QHSSE-306`, incluant le projet multidisciplinaire de fin de niveau 3).
- Examens finaux `EXAM-N1-FINAL`, `EXAM-N2-FINAL`, `EXAM-N3-FINAL` + certificats internes de niveau vérifiables.
- **Ateliers professionnels numériques (`/espace/ateliers`)** : matrice de risques, arbre des causes, rapport d'inspection & plan d'action, calculateurs TF/TG + indice VLEP + IPR AMDEC, audit interne & non-conformité, sauvegardés en base par utilisateur.

## Derniers tests (2026-12-22)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (9 fichiers, 22 tests).
- `npm.cmd run build` : **RÉUSSI**.
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (4/4 assertions V2.0 : 27 modules publiés, examens N1/N2/N3, isolation RLS `professional_workshops`).

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V2.4 → poser le tag `v2.4.0` → ouvrir **V3.0 (Parcours Master N4/N5, Laboratoire virtuel QHSSE, QHSSE Virtual Company & Projet de recherche appliquée)**.
