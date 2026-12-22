# Changelog

Format inspiré de Keep a Changelog ; versions SemVer.

## [Non publié] — V1.0 Parcours Licence 1 complet (en attente de validation — 2026-12-22)
### Ajouté
- Migration SQL `20261222130000_level1_exams_and_certificates.sql` : portée `semester` et `level` pour les évaluations, émission idempotente côté serveur `issue_level_certificate` (code `QMA-N1-...`).
- Finalisation complète du **Niveau 1 — Fondamentaux QHSSE** (2 semestres, 6 UE, 15 modules publiés `QHSSE-101` à `QHSSE-115` couvrant sciences fondamentales, méthodologie, communication, qualité, environnement, droit du travail, hygiène industrielle et projet de synthèse).
- 15 nouvelles questions objectives vérifiées, 12 examens finaux de modules complémentaires, 2 examens semestriels (`EXAM-N1-S1`, `EXAM-N1-S2`) et l'examen final de niveau (`EXAM-N1-FINAL`) peuplés via `scripts/seed-v10.ts` (+ indexation RAG vérifiée).
- UI mise à jour pour les examens semestriels/final dans `/espace/formations`, le certificat interne de Niveau 1 dans `/espace/certificats` et le catalogue complet de 15 modules dans `/catalogue`.
- Tests unitaires (20 tests Vitest) et tests live Supabase staging V1.0 (5/5 assertions : 15 modules publiés, `EXAM-N1-FINAL`, certificat Niveau 1 idempotent et vérifiable publiquement).

## [0.5.0] — V0.5 Intelligence artificielle et apprentissage adaptatif (2026-12-22)
### Ajouté
- Migration SQL `20261222120000_ai_and_adaptive.sql` (11 tables : routeur/quotas/cache/logs IA, corpus RAG vérifié, grilles et résultats de correction ouverte, flashcards et planning SM-2, recommandations adaptatives, RLS sur toutes les tables).
- Couche d'abstraction multi-fournisseurs (`src/lib/ai/`) compatible OpenAI, Google Gemini, Anthropic Claude, modèles open source (OpenAI-compatible) et **mode de secours déterministe local (0 €)**, avec cache, quotas, journalisation des coûts, protection contre les injections de prompts et verrouillage automatique pendant une évaluation en cours.
- Corpus RAG vérifié (40 extraits sourcés), 3 grilles de correction ouverte (avec seuil de confiance 75 % bloquant toute validation automatique en cas de faible confiance) et 12 cartes SM-2 peuplés via `scripts/seed-v05.ts`.
- Pages `/espace/tuteur`, `/espace/exercices-ouverts`, `/espace/revisions` (SM-2), `/espace/planificateur` (parcours configurable 2 400 h / 38 h par semaine, révisions 20 %, consolidation) et `/admin/ia` (supervision des coûts et kill-switch).
- Tests unitaires (18 tests Vitest) et tests de sécurité/RLS V0.5 en réel sur Supabase staging (6/6 assertions).

## [0.4.0] — V0.4 Certificats et passeport de compétences (2026-12-22)
### Ajouté
- Migration SQL `20261222110000_competencies_and_certificates.sql` : référentiel de compétences, prérequis, suivi de maîtrise apprenant (les compétences `field_required` ne sont jamais validées par la plateforme seule), certificats internes idempotents côté serveur, vérifications publiques à données minimales et révocations traçables.
- Peuplement du référentiel de 8 compétences et 4 liens de prérequis (`scripts/seed-v04.ts`).
- Générateur PDF A4 paysage + QR code embarqué (`pdf-lib` + `qrcode`) via `/api/certificates/[publicCode]/pdf`, portant la mention obligatoire de certificat interne de réussite.
- Page publique de vérification `/verifier` et `/verifier/[publicCode]` (données minimales, consentement explicite de l'apprenant pour afficher son nom, détection immédiate des certificats révoqués).
- Espace **Mes certificats** (`/espace/certificats`), **Passeport de compétences** (`/espace/passeport`) et administration des révocations (`/admin/certificats`).
- Tests unitaires PDF/QR (15 tests Vitest) et tests de sécurité/idempotence/vérification publique en réel sur Supabase staging (7/7 assertions).

## [0.3.0] — V0.3 Évaluations et corrections automatiques (2026-12-22)
### Ajouté
- Migration SQL `20261222100000_assessments.sql` : banques de questions, versions immuables, table séparée `question_answer_keys` inaccessible aux apprenants, évaluations, tentatives verrouillées, réponses corrigées, `security_events`, notation déterministe serveur (`grade_question_answer`, `start_assessment_attempt`, `submit_assessment_attempt`).
- 26 questions objectives sourcées (9 types : choix unique/multiples, vrai/faux, classement, association, texte à compléter, numérique avec tolérance, identification de dangers, matrice de risques 4×4) et 6 évaluations opérationnelles pour `QHSSE-101`, `QHSSE-102` et `QHSSE-103` (`scripts/seed-v03.ts`).
- Interface d'évaluation (`/espace/evaluations/[assessmentCode]` et `/tentative/[attemptId]`) avec chronomètre, correction détaillée post-soumission, plan de remédiation ciblé et sélection renouvelée des questions.
- Page Mes résultats (`/espace/resultats`) reliée à l'historique réel et statistiques individuelles.
- Tests unitaires (13 tests) et tests de sécurité/RLS en réel sur Supabase staging (9/9 assertions).

## [0.2.0] — V0.2 Premiers enseignements académiques (2026-12-22)
### Ajouté
- Migration SQL `20261222090000_curriculum_and_learning.sql` (structure académique, références, ressources, glossaire, gouvernance éditoriale, inscriptions, progression, notes personnelles, favoris, RLS).
- Format de contenu structuré validé par Zod (`src/features/reader/content-schema.ts`, ADR-004).
- Trois modules académiques exemplaires du Niveau 1 entièrement rédigés, sourcés et peuplés en base (`scripts/seed-v02.ts`) :
  - `QHSSE-101` — Introduction générale au QHSSE (8 chapitres) ;
  - `QHSSE-102` — Dangers, risques et principes de prévention (10 chapitres) ;
  - `QHSSE-103` — Fondamentaux de la santé et sécurité au travail (10 chapitres).
- Catalogue dynamique (`/catalogue`), espace Mes formations avec inscription et barre de progression, lecteur de cours confortable (`/espace/formations/[moduleCode]/[segmentCode]`), reprise automatique de la lecture, favoris, notes personnelles, glossaire bilingue FR/EN (`/espace/glossaire`) et bibliographie vérifiable.
- Administration des contenus (`/admin/contenus`) avec changement de statut journalisé.
- Tests unitaires V0.2 et tests d'isolation RLS V0.1+V0.2 sur Supabase staging (11/11).

## [0.1.0] — V0.1 Fondations techniques et authentification (2026-12-20)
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
