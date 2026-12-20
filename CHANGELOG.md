# Changelog

Format inspiré de Keep a Changelog ; versions SemVer.

## [Non publié] — V0.1 Fondations techniques et authentification (en cours — 2026-12-20)
### Ajouté
- Application Next.js 16 (App Router), TypeScript strict, Tailwind CSS 4, mode clair/sombre, polices Inter et Source Serif 4.
- Migration SQL `20261220090000_identity.sql` (7 tables, RLS, fonctions sécurisées de rôles et journalisation) et script manuel `bootstrap_super_admin.sql`.
- Authentification Supabase (inscription, vérification email, connexion, déconnexion, réinitialisation mot de passe, suppression de compte, Google OAuth optionnel) et protection des routes via `src/proxy.ts`.
- Parcours d'accueil personnalisable (jusqu'à 38 h/semaine, volume indicatif configurable de 2 400 h).
- 8 pages publiques, espace apprenant (6 rubriques avec états vides explicites) et administration minimale (utilisateurs, rôles, journal d'audit).
- Tests unitaires Vitest (9 tests), squelette Playwright E2E et workflow CI GitHub Actions.

## [0.0.0] — V0.0 Cadrage (2026-12-20)
### Ajouté
- Documentation de cadrage : vision, benchmark, spécifications, architecture, curriculum, modèle de données, sécurité, feuille de route, backlog, décisions, risques, état du projet, passation.
