# Passation de session

## Session 2026-12-22 — V2.0 (V2.1–V2.4) Parcours Licence 2 & Licence 3 + Ateliers professionnels
- **Travail effectué** :
  - Tag `v1.0.0` posé et poussé.
  - Migration `20261222150000_workshops_and_v2.sql` appliquée sur Supabase staging.
  - Peuplement des Niveaux N2 & N3 (12 modules `QHSSE-201`..`QHSSE-306`, 12 questions opérationnelles, `EXAM-N2-FINAL`, `EXAM-N3-FINAL`, RAG).
  - Implémentation des ateliers professionnels numériques (`/espace/ateliers`) et des calculateurs QHSSE (criticité, indice VLEP additif, TF/TG, IPR AMDEC).
  - Validation complète (`typecheck`, `lint`, `vitest` 22/22, `verify-rls.mjs` 4/4, `build`, push GitHub, déploiement Preview Vercel).
- **Prochaine étape** : après validation utilisateur, poser `v2.4.0` et lancer **V3.0 — Parcours Master (N4/N5) & Laboratoire virtuel QHSSE**.
