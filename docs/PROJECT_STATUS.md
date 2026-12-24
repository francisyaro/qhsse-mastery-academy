# État du projet

- **Version actuelle** : V3.5 — Parcours Master (N4/N5), Laboratoire virtuel QHSSE, QHSSE Virtual Company (FTIE) & Projet de recherche appliquée (**livrée en préproduction, en attente de validation utilisateur avant tag `v3.5.0`**)
- **Dernière version validée** : V2.4 (`v2.4.0`)
- **Date** : 2026-12-24

## Terminé (V3.1–V3.5)
- Tag `v2.4.0` posé et poussé sur GitHub.
- Migration SQL `20261224100000_master_and_virtual_lab.sql` appliquée sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) : tables `simulations`, `simulation_scenarios`, `simulation_answer_keys` (admin-only), `simulation_attempts`, `professional_projects` + RPC `submit_simulation_attempt`.
- **35 modules publiés** au total : 15 N1 + 6 N2 + 6 N3 + **4 Niveau 4 Manager QHSSE** (`QHSSE-401`..`QHSSE-404`) + **4 Niveau 5 Expertise QHSSE avancée** (`QHSSE-501`..`QHSSE-504` : HAZOP/Bow-Tie, LOPA/SIL, ATEX, EIES/Recherche appliquée).
- Examens finaux `EXAM-N1-FINAL` à `EXAM-N5-FINAL` publiés.
- **Laboratoire virtuel QHSSE (`/espace/laboratoire`)** : 4 simulations interactives sur scénarios structurés (2 étapes chacune : inspection chantier, hygiène industrielle bruit/solvants, audit interne ISO 45001, gestion de crise fuite NH3) évaluées côté serveur.
- **QHSSE Virtual Company (`/espace/entreprise-virtuelle`)** : entreprise fictive fil conducteur **FasoTech Industrie & Énergie (FTIE)** (organigramme, 4 unités industrielles, indicateurs simulés, 5 missions progressives du Stagiaire au Consultant).
- **Projet de recherche appliquée (`/espace/recherche`)** : espace structuré (problématique, objectifs, méthodologie, données simulées explicitement identifiées, analyse, conclusions), persistance RLS par utilisateur et export Markdown (`.md`).

## Derniers tests (2026-12-24)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (10 fichiers, 25 tests).
- `npm.cmd run build` : **RÉUSSI** (Next.js 16.5.3 Turbopack).
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (7/7 assertions V3.0 : 35 modules publiés, examens N1–N5, `simulation_answer_keys` inaccessible aux apprenants, RPC `submit_simulation_attempt` serveur, isolation RLS `simulation_attempts` & `professional_projects`).

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V3.5 → poser le tag `v3.5.0` → ouvrir **V4.0 (Préparation aux qualifications internationales : NEBOSH IGC, NEBOSH Level 6 Diploma, IOSH Managing Safely, Audits ISO, Exam Coach & Orientation officielle)**.
