# AGENTS.md — QHSSE Mastery Academy

> *De l'apprentissage à l'expertise professionnelle.*
> Fichier de référence pour toute IA agentique ou développeur reprenant le projet. **Le dépôt Git et `docs/` font foi**, pas la mémoire conversationnelle.

## 1. Vision
Académie numérique d'autoformation QHSSE (Qualité, Hygiène, Santé, Sécurité, Environnement), du niveau « L1 » interne au niveau expert, avec préparation (non agréée) aux qualifications NEBOSH / IOSH / ISO. Usage personnel d'abord, architecture ouverte au multi-utilisateurs (voir `docs/PRODUCT_VISION.md`).

## 2. Architecture (résumé — détail dans `docs/ARCHITECTURE.md`)
- Monolithe modulaire **Next.js (App Router) + TypeScript strict**, Tailwind, shadcn/ui, Zod, React Hook Form.
- **Supabase** (PostgreSQL, Auth, Storage, RLS), migrations SQL versionnées dans `supabase/migrations/`.
- Hébergement **Vercel** (preview = préproduction ; production uniquement après accord explicite).
- IA (à partir de V0.5 seulement) derrière une couche `lib/ai/` indépendante du fournisseur.

## 3. Conventions techniques
- Code en anglais (identifiants, commits), contenus et UI en français (i18n prévu).
- Arborescence par domaine : `src/features/<domaine>/` (auth, catalog, reader, assessment, certificates…), `src/lib/` (clients, utilitaires), `src/app/` (routes uniquement).
- Validation Zod de toute entrée côté serveur. Aucun calcul de note côté client.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`). Branches `feat/*`, `fix/*`, `docs/*` → PR vers `main`.
- Ne jamais réécrire l'historique Git sans autorisation.

## 4. Règles de développement
- Développement **incrémental par version** (`docs/ROADMAP.md`). Aucune version suivante sans validation écrite de l'utilisateur.
- Aucune fonctionnalité fictive : ce qui n'existe pas est masqué ou marqué « Bientôt disponible ».
- Tables créées uniquement lorsque la fonctionnalité correspondante est développée.
- Documenter toute décision structurante dans `docs/DECISIONS.md` (format ADR).

## 5. Règles pédagogiques
- Hiérarchie : Parcours → Niveau → Semestre → UE → Module → Chapitre → Segment → Activité → Évaluation.
- Seuils internes configurables (80 % par défaut) — **jamais présentés comme officiels**.
- Aucune référence inventée ; chaque contenu porte sources, version, statut, niveau de confiance.
- Statuts de contenu : `draft`, `in_review`, `verified`, `published`, `needs_revision`, `archived`, `quarantined`.
- Un contenu généré par IA n'est **jamais** « vérifié » par défaut.
- Certificats = **certificats internes de réussite** ; ni diplôme, ni qualification NEBOSH/IOSH/ISO.
- Distinguer : connaissances théoriques / compétences simulées / compétences professionnelles réelles.

## 6. Sécurité (détail : `docs/SECURITY.md`)
- RLS activée sur **toutes** les tables exposées. Clé `service_role` uniquement côté serveur, jamais préfixée `NEXT_PUBLIC_`.
- Rôles privilégiés non attribuables par formulaire public ; changements de rôle journalisés.
- Réponses correctes jamais envoyées au navigateur avant soumission.
- Aucun secret dans Git (`.env*` ignorés, `.env.example` seul versionné).

## 7. Tests
`npm run lint` · `npm run typecheck` · `npm run test` (Vitest) · `npm run test:e2e` (Playwright) · `npm run build`.
Ne jamais déclarer un test réussi sans l'avoir exécuté ; documenter les tests non exécutés.

## 8. Déploiement
- Environnements : local / préproduction (Vercel Preview + projet Supabase dédié) / production.
- Aucune ressource externe, dépense, dépôt public ou déploiement prod sans accord explicite.
- Aucune migration destructive automatique en production.

## 9. Environnement local connu (Windows)
- PowerShell bloque les scripts `.ps1` : utiliser `npm.cmd`, `npx.cmd`, `vercel.cmd`.
- Supabase CLI, Docker, pnpm : non installés (au 2026-12-20).

## 10. Instructions de reprise
1. Lire `AGENTS.md` → `docs/PROJECT_STATUS.md` → `docs/SESSION_HANDOVER.md` → `docs/ROADMAP.md` → `docs/BACKLOG.md`.
2. `git status` / `git log --oneline -20`.
3. Vérifier ce qui fonctionne réellement avant d'ajouter quoi que ce soit.
4. Reprendre la prochaine tâche prioritaire indiquée dans `PROJECT_STATUS.md`.
5. En fin de session : mettre à jour `PROJECT_STATUS.md`, `SESSION_HANDOVER.md`, `CHANGELOG.md`.
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
