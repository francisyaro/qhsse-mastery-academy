# État du projet

- **Version actuelle** : V0.5 — Intelligence artificielle et apprentissage adaptatif (**livrée en préproduction, en attente de validation utilisateur avant tag `v0.5.0`**)
- **Dernière version validée** : V0.4 (`v0.4.0`)
- **Date** : 2026-12-22

## Terminé (V0.5)
- Tag `v0.4.0` posé et poussé sur GitHub.
- Migration SQL `20261222120000_ai_and_adaptive.sql` appliquée sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`).
- Peuplement de 40 extraits RAG vérifiés, 3 grilles de correction ouverte et 12 cartes SM-2 (`scripts/seed-v05.ts`).
- Couche IA indépendante du fournisseur (`src/lib/ai/`) avec adaptateurs OpenAI / Gemini / Anthropic / OpenAI-compatible + repli local déterministe (0 €), cache, quotas par utilisateur, protection contre les injections de prompts et verrouillage pendant un examen en cours.
- Tuteur socratique (`/espace/tuteur`), correction ouverte à seuil de confiance (`/espace/exercices-ouverts`), répétition espacée SM-2 (`/espace/revisions`), planificateur personnel 2 400 h / 38 h (`/espace/planificateur`) et supervision des coûts IA (`/admin/ia`).

## Derniers tests (2026-12-22)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (7 fichiers, 18 tests dont SM-2, planificateur 2 400 h / 38 h, détection d'injections de prompts).
- `npm.cmd run build` : **RÉUSSI**.
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (6/6 assertions V0.5 : accès RAG vérifié + flashcards, isolation conversations/messages/révisions A/B, blocage modification `ai_provider_settings`).
- `npm.cmd run test:e2e` (Playwright navigateur) : **NON EXÉCUTÉ** (navigateurs Playwright non installés).

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V0.5 → poser le tag `v0.5.0` → démarrer **V1.0 — Parcours Licence 1 complet** (finalisation des 2 semestres, 6 UE, modules manquants, évaluations, examens semestriels/final de niveau et certificat interne de niveau 1).
