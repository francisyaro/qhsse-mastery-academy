# Passation de session

## Session 2026-12-22 — V0.5 Intelligence artificielle et apprentissage adaptatif
- **Travail effectué** :
  - Tag `v0.4.0` posé et poussé.
  - Migration `20261222120000_ai_and_adaptive.sql` appliquée sur Supabase staging (`cxizfcmxfzeikkgcylsk`).
  - Peuplement du corpus RAG vérifié (40 extraits), de 3 grilles de correction ouverte et de 12 flashcards SM-2 (`scripts/seed-v05.ts`).
  - Implémentation de la couche IA multi-fournisseurs (`src/lib/ai/`) avec repli déterministe 0 €, quotas, cache, anti-injection, verrouillage pendant examen, tuteur socratique, exercices ouverts, révisions SM-2, planificateur 2 400 h / 38 h et tableau de supervision `/admin/ia`.
  - Validation complète (`typecheck`, `lint`, `vitest` 18/18, `verify-rls.mjs` 6/6, `build`, push GitHub, déploiement Preview Vercel).
- **Prochaine étape** : après validation utilisateur, poser `v0.5.0` et lancer **V1.0 — Parcours Licence 1 complet**.
