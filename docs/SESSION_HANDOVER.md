# Passation de session (Session Handover)

- **Date** : 2026-12-24
- **Version travaillée** : V3.0 (V3.1–V3.5 — Parcours Master N4/N5, Laboratoire virtuel QHSSE, QHSSE Virtual Company & Recherche appliquée)

## Travail effectué
1. Tag `v2.4.0` posé et poussé sur `origin main`.
2. Migration `supabase/migrations/20261224100000_master_and_virtual_lab.sql` créée et appliquée sur Supabase staging (`cxizfcmxfzeikkgcylsk`).
3. Rédaction et peuplement (`scripts/seed-v30.ts`) de 8 nouveaux modules Master (`QHSSE-401`..`QHSSE-404`, `QHSSE-501`..`QHSSE-504`), 8 questions avancées, `EXAM-N4-FINAL`, `EXAM-N5-FINAL`, indexation RAG et 4 simulations interactives (8 scénarios au total).
4. Développement des espaces `/espace/laboratoire`, `/espace/entreprise-virtuelle` (FTIE) et `/espace/recherche` (persistance RLS + export Markdown `.md`).
5. Mise à jour de la navigation (`/espace/layout.tsx`), du catalogue (`/catalogue`), de la page d'accueil et du pied de page.
6. Validation complète : `typecheck`, `lint`, Vitest (25/25), `verify-rls.mjs` live (7/7), `next build`, commit/push GitHub et déploiement Vercel Preview vérifié.

## Instructions de reprise
1. Lire `AGENTS.md` → `docs/PROJECT_STATUS.md` → `docs/ROADMAP.md`.
2. Après validation utilisateur de V3.5 : poser le tag `v3.5.0`, pousser le tag et démarrer **V4.0 — Préparation aux qualifications internationales (NEBOSH IGC/Diploma, IOSH, Audits ISO, Exam Coach & Orientation officielle)**.
