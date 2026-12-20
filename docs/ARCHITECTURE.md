# Architecture logicielle

## 1. Vue d'ensemble
```mermaid
flowchart LR
  U[Navigateur / PWA] --> N["Next.js App Router (Vercel)"]
  N -->|"Server Components, Server Actions, Route Handlers"| S[(Supabase PostgreSQL + RLS)]
  N --> A[Supabase Auth]
  N --> ST[Supabase Storage]
  N -.V0.5.-> AI["Couche IA (lib/ai) : OpenAI / Gemini / Claude / OSS"]
  AI -.-> R[("pgvector : document_embeddings")]
```
Monolithe modulaire. Pas de microservices.

## 2. Choix technologiques (versions stables à figer à l'initialisation V0.1 via `npm view`)
| Couche | Choix |
|---|---|
| Framework | Next.js (dernière stable, App Router), React stable correspondant |
| Langage | TypeScript `strict: true`, `noUncheckedIndexedAccess` |
| UI | Tailwind CSS, shadcn/ui (Radix), Lucide, next-themes (clair/sombre) |
| Formulaires | React Hook Form + Zod (schémas partagés client/serveur) |
| Graphiques | Recharts (V0.3+) |
| Contenus | **JSON structuré validé par Zod stocké en base** (blocs typés : texte Markdown restreint, encadré, tableau, formule KaTeX, figure, exercice) — rendu sans exécution de code (voir ADR-004) |
| Backend | Supabase : Postgres, Auth, Storage, RLS ; `@supabase/ssr` |
| Tests | Vitest + Testing Library, Playwright, tests SQL RLS (pgTAP via Supabase CLI lorsqu'installée) |
| Qualité | ESLint, Prettier, Husky + lint-staged (optionnel) |
| CI | GitHub Actions : lint, typecheck, test, build sur PR |
| PDF (V0.4) | `@react-pdf/renderer` ou `pdf-lib` (à décider), QR via `qrcode` |

## 3. Arborescence cible
```
src/
  app/                 (public)/ (auth)/ (learner)/app/ (admin)/admin/ api/
  features/
    auth/ onboarding/ profile/ catalog/ reader/ progress/
    assessment/ competencies/ certificates/ admin/ planner/ ai/
  components/ui/       (shadcn)
  lib/ supabase/{server,client,admin}.ts  validation/ utils/
  content/             (sources JSON de contenus, importées par script)
supabase/
  migrations/  seed.sql  tests/
docs/  tests/e2e/
```
Chaque `feature` expose : `actions.ts` (Server Actions), `queries.ts`, `schemas.ts` (Zod), `components/`, `*.test.ts`.

## 4. Principes
- **Server-first** : lecture des données en Server Components ; écritures via Server Actions validées Zod ; RLS comme seconde barrière.
- **Logique critique en base** quand l'atomicité compte (soumission d'évaluation, émission de certificat) : fonctions PostgreSQL `security definer` contrôlées, transactions, idempotence.
- **Client `admin` (service_role)** importable uniquement dans du code `server-only`.
- **Feature flags** en base (`feature_flags`) pour masquer ce qui n'est pas prêt.

## 5. Couche IA (conception, implémentation V0.5)
Interface `AIProvider { generate(task, input, schema) }` ; routeur par tâche (tutorat, correction ouverte, résumé) avec politique coût/fiabilité ; quotas par utilisateur ; journal `ai_usage_logs` ; cache par hash d'entrée ; sorties structurées validées Zod ; contexte RAG limité aux documents `verified` ; séparation stricte instructions système / contenu utilisateur ; repli sans IA. **Les évaluations objectives n'appellent jamais l'IA.**

## 6. Environnements
| Env | Front | Base | Notes |
|---|---|---|---|
| Local | `next dev` | Projet Supabase de dev (cloud gratuit) ou Supabase local (nécessite Docker, non installé) | `.env.local` |
| Préproduction | Vercel Preview (branche `develop`/PR) | Projet Supabase « staging » | Données de démo |
| Production | Vercel Production (`main`) | Projet Supabase « prod » | Après accord explicite |
⚠️ Offre gratuite Supabase : 2 projets actifs/organisation → dev+staging en gratuit ; la prod nécessitera un arbitrage (voir RISK_REGISTER, coûts).

## 7. Design system envisagé
- **Identité** : académique et sobre. Couleur primaire bleu ardoise profond (confiance, savoir), accent vert sécurité (validation), ambre (avertissement), rouge (danger) — codes couleur cohérents avec la signalétique de sécurité sans la copier.
- **Typographie** : Inter (UI) + Source Serif 4 (lecture longue) — polices libres (OFL) ; corps 17–18 px en lecture, interligne 1,6, largeur de ligne ~70 caractères.
- **Composants** : shadcn/ui personnalisés (Button, Card limitée, Tabs, Dialog, Progress, Badge de statut de contenu, Alert pédagogique « À retenir / Attention / Réglementation / Exemple terrain »).
- **Badges de nature** : `Théorie`, `Compétence simulée`, `Pratique terrain requise` — visibles sur modules et certificats.
- **Mode clair/sombre**, focus visible, animations ≤ 200 ms et respect de `prefers-reduced-motion`.
- **Lecteur** : sommaire latéral repliable, zone centrale, barre de progression, précédent/suivant, panneau notes/glossaire/sources.
