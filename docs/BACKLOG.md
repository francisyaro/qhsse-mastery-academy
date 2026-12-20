# Backlog

Priorités : P0 bloquant · P1 important · P2 souhaitable. Statuts : `todo`, `doing`, `done`, `blocked`.

| ID | Description | Prio | Version | Dépend. | Critère d'acceptation | Statut |
|---|---|---|---|---|---|---|
| CAD-01 | Documentation de cadrage V0.0 | P0 | V0.0 | — | 14 livrables présents | done |
| CAD-02 | Validation du cadrage par l'utilisateur | P0 | V0.0 | CAD-01 | Accord écrit | todo |
| ENV-01 | Vérifier/obtenir accès GitHub (gh auth) | P0 | V0.1 | CAD-02 | `gh auth status` OK, compte confirmé | blocked (config gh inaccessible depuis le sandbox) |
| ENV-02 | Vérifier/obtenir accès Vercel (`vercel whoami`) | P0 | V0.1 | CAD-02 | Compte confirmé | blocked (idem) |
| ENV-03 | Créer projets Supabase dev + staging (gratuits) | P0 | V0.1 | autorisation | URL + clés en `.env.local` (non versionné) | todo |
| ENV-04 | Installer Supabase CLI (via `npx supabase`) | P1 | V0.1 | — | `npx supabase --version` OK | todo |
| TEC-01 | Initialiser Next.js/TS strict/Tailwind/shadcn | P0 | V0.1 | CAD-02 | `npm run build` OK | todo |
| TEC-02 | ESLint, Prettier, Vitest, Playwright, scripts npm | P0 | V0.1 | TEC-01 | Commandes exécutables | todo |
| TEC-03 | CI GitHub Actions (lint/typecheck/test/build) + scan secrets | P1 | V0.1 | ENV-01 | CI verte sur PR | todo |
| DB-01 | Migration identité + RLS + trigger profil | P0 | V0.1 | ENV-03 | Tests d'isolation OK | todo |
| AUTH-01 | Inscription + vérification email | P0 | V0.1 | DB-01 | Compte créé puis vérifié | todo |
| AUTH-02 | Connexion/déconnexion/session/middleware | P0 | V0.1 | AUTH-01 | Routes protégées redirigent | todo |
| AUTH-03 | Réinitialisation du mot de passe | P0 | V0.1 | AUTH-01 | Reset de bout en bout | todo |
| AUTH-04 | Suppression de compte | P1 | V0.1 | AUTH-02 | Données supprimées/anonymisées | todo |
| AUTH-05 | Google OAuth (flag) | P2 | V0.1 | AUTH-02 | Connexion Google en préprod | todo |
| ONB-01 | Questionnaire d'accueil | P0 | V0.1 | DB-01 | Préférences enregistrées | todo |
| PUB-01 | Pages publiques (10) | P1 | V0.1 | TEC-01 | Pages accessibles, mentions légales internes | todo |
| LRN-01 | Espace apprenant (6 rubriques, états vides) | P0 | V0.1 | AUTH-02 | Navigation OK, aucune fonctionnalité fictive | todo |
| ADM-01 | Admin : utilisateurs, rôles, journal | P1 | V0.1 | DB-01 | Accès refusé aux non-admins (test) | todo |
| DEP-01 | Déploiement préproduction Vercel | P0 | V0.1 | ENV-01..03 | URL accessible, auth testée en réel | todo |
| RES-01 | Lire spécifications NEBOSH officielles (version/date) | P1 | V4.1 (veille dès V0.2) | — | BENCHMARK mis à jour | todo |
| RES-02 | Fiches RNCP et maquettes universitaires | P1 | V1.0 | — | Analyse comparative volumes horaires | todo |
| CNT-01 | Rédaction QHSSE-101 | P0 | V0.2 | V0.1 | Module complet sourcé | todo |
| CNT-02 | Rédaction QHSSE-102 | P0 | V0.2 | V0.1 | idem | todo |
| CNT-03 | Rédaction QHSSE-103 | P0 | V0.2 | V0.1 | idem | todo |
| OPS-01 | Stratégie de sauvegarde (pg_dump planifié) | P1 | V0.2 | ENV-03 | Restauration testée | todo |
