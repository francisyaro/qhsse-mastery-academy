# Registre des décisions (ADR)

## ADR-001 — Monolithe modulaire Next.js + Supabase
- **Date** : 2026-12-20 · **Statut** : proposée (validation V0.0)
- **Contexte** : projet personnel évolutif, un seul développeur-agent, budget nul au départ.
- **Alternatives** : back-end séparé (NestJS), microservices, Firebase.
- **Justification** : imposé par le cahier des charges ; Postgres + RLS adaptés aux exigences d'isolation et de transactions ; coût faible.
- **Conséquences** : discipline de découpage par `features/` ; logique critique en fonctions SQL.

## ADR-002 — Notation objective déterministe côté serveur, sans IA
- **Date** : 2026-12-20 · **Statut** : proposée
- **Justification** : fiabilité, reproductibilité, coût nul, indépendance fournisseur.
- **Conséquences** : l'IA n'intervient que pour tutorat, RAG et correction de réponses ouvertes (avec seuil de confiance).

## ADR-003 — Tables introduites progressivement
- **Date** : 2026-12-20 · **Statut** : proposée
- **Justification** : éviter un schéma spéculatif ; migrations documentées.

## ADR-004 — Contenus pédagogiques en JSON structuré validé (pas de MDX exécutable)
- **Date** : 2026-12-20 · **Statut** : proposée
- **Contexte** : le prompt autorise MDX ou un format structuré sécurisé ; contenus administrables en base (V0.2).
- **Alternatives** : MDX en fichiers (riche mais exécute du code, peu administrable), Markdown brut.
- **Justification** : sécurité (aucune exécution), versionnement en base, métadonnées (sources, statut), édition via admin.
- **Conséquences** : bibliothèque de blocs typés et un rendu React dédié ; sources rédigées en fichiers JSON dans `src/content/` importées par script.

## ADR-005 — Préproduction = Vercel Preview + projet Supabase dédié
- **Date** : 2026-12-20 · **Statut** : proposée
- **Conséquences** : 2 projets Supabase gratuits (dev, staging) ; la production impose soit un 3ᵉ projet (offre payante ou seconde organisation), soit une décision ultérieure.

## ADR-006 — Seuils de réussite en paramètres (`system_settings`)
- **Date** : 2026-12-20 · **Statut** : proposée · 80 % par défaut, jamais présentés comme officiels.

## ADR-007 — Typage des compétences (théorie / simulée / terrain requise)
- **Date** : 2026-12-20 · **Statut** : proposée · Garantit le principe 17.

## ADR-008 — npm comme gestionnaire de paquets
- **Date** : 2026-12-20 · **Statut** : acceptée · npm 11 disponible ; pnpm absent. Utiliser `npm.cmd` sous PowerShell (politique d'exécution).

## ADR-009 — Next.js 16 : convention `proxy.ts` et désactivation de `cacheComponents` en V0.1
- **Date** : 2026-12-20 · **Statut** : acceptée
- **Contexte** : Next.js 16.5.3 remplace `middleware.ts` par `src/proxy.ts` et propose `cacheComponents: true` par défaut dans le gabarit.
- **Justification** : utiliser la convention officielle `src/proxy.ts` ; désactiver `cacheComponents` en V0.1 afin de garder un modèle d'authentification SSR simple et déterministe (layouts `/espace` et `/admin` en `force-dynamic`).
- **Conséquences** : aucun risque de mise en cache involontaire de données authentifiées.
