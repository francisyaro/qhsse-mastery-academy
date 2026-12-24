# Modèle de données

Principe : tables introduites **au moment** où la fonctionnalité est développée. Toutes en schéma `public` avec RLS activée, `id uuid default gen_random_uuid()`, `created_at`, `updated_at` (trigger).

## 1. V0.1 — Identité et administration (migration `0001_identity.sql`)
| Table | Colonnes principales | RLS |
|---|---|---|
| `profiles` | `id` (= `auth.users.id`, PK/FK cascade), `full_name`, `display_name`, `locale`, `onboarding_completed_at`, `deleted_at` | select/update : `id = auth.uid()` ; admin : select |
| `roles` | `code` (PK : learner, admin, super_admin), `label` | select : authentifiés |
| `user_roles` | `user_id`, `role_code`, `granted_by`, `granted_at` ; PK(user_id, role_code) | select : soi-même ou admin ; **insert/update/delete : aucune policy** → uniquement via fonction `grant_role()` `security definer` vérifiant `super_admin` |
| `learner_preferences` | `user_id` PK, `academic_level`, `professional_experience_years`, `prior_knowledge jsonb`, `goals text[]`, `interest_domains text[]`, `weekly_hours numeric`, `preferred_language`, `target_qualifications text[]`, `target_dates jsonb`, `total_plan_hours default 2400` | soi-même uniquement |
| `audit_logs` | `actor_id`, `action`, `target_type`, `target_id`, `metadata jsonb`, `ip_hash`, `created_at` | select : admin ; insert : via fonctions serveur ; pas d'update/delete |
| `system_settings` | `key` PK, `value jsonb` (ex. seuils 0.8) | select : authentifiés ; write : super_admin |
| `feature_flags` | `key` PK, `enabled`, `description` | select : tous ; write : super_admin |

Trigger `on_auth_user_created` → crée `profiles` + rôle `learner`. Fonction `is_admin()` / `has_role(text)` `stable security definer` pour les policies.

## 2. Introductions prévues
| Version | Tables |
|---|---|
| V0.2 | `learning_paths`, `academic_levels`, `semesters`, `teaching_units`, `modules`, `chapters`, `segments`, `activities`, `enrollments`, `learner_progress`, `learner_notes`, `bookmarks`, `glossary_terms`, `resources`, `source_references`, `content_versions`, `content_reviews` |
| V0.3 | `question_banks`, `questions`, `question_versions`, `question_options`, `assessments`, `assessment_questions`, `assessment_attempts`, `assessment_answers`, `security_events` |
| V0.4 | `competencies`, `competency_prerequisites`, `module_competencies`, `question_competencies`, `learner_competencies`, `certificates`, `certificate_verifications`, `certificate_revocations` |
| V0.5 | `grading_rubrics`, `grading_results`, `ai_conversations`, `ai_messages`, `ai_usage_logs`, `ai_provider_settings`, `document_embeddings` (pgvector), `revision_schedules`, `learning_sessions`, `learning_recommendations` |
| V3.x | `simulations`, `simulation_scenarios`, `simulation_attempts`, `simulation_decisions`, `professional_projects` |
| V5.5 | `organizations`, `organization_members`, `groups`, `licenses` (+ `organization_id` sur les tables concernées) |

## 3. Règles clés (anticipées)
- **Contenus** : colonnes communes `code` (stable, unique), `version`, `status` (enum 7 statuts), `confidence_level` (A–D), `production_mode`, `published_at`.
- **Questions** : `question_versions` immuables ; une tentative référence `question_version_id` ; les réponses correctes stockées dans des colonnes/tables **non lisibles** par le rôle `authenticated` (lecture via fonction de notation uniquement).
- **Tentatives** : création et soumission via fonctions `start_attempt()` / `submit_attempt()` (transaction, contrôle d'idempotence par `attempt_id` + statut).
- **Certificats** : `issue_certificate()` idempotente (contrainte unique `user_id, scope_type, scope_id` hors révoqués), `public_code` aléatoire non devinable.
- **Multi-tenant futur** : ne pas coder en dur l'hypothèse mono-utilisateur ; prévoir l'ajout d'`organization_id` nullable.

## 4. Migrations
Fichiers `supabase/migrations/<timestamp>_<nom>.sql`, jamais modifiés après application sur un environnement partagé ; documentés ici (journal ci-dessous).

| Migration | Version | Description | Statut |
|---|---|---|---|
| `20261220090000_identity.sql` | V0.1 | Tables identité, rôles, préférences, audit_logs, system_settings, feature_flags, RLS, fonctions sécurisées | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
| `20261222090000_curriculum_and_learning.sql` | V0.2 | Structure académique (7 tables), ressources/références/glossaire, gouvernance, inscriptions, progression, notes, favoris, RLS | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
| `20261222100000_assessments.sql` | V0.3 | Banques, questions versionnées, clés de correction isolées (`question_answer_keys`), évaluations, tentatives, réponses, `security_events`, fonctions transactionnelles `start_assessment_attempt` / `submit_assessment_attempt` | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
| `20261222110000_competencies_and_certificates.sql` | V0.4 | Compétences (`competencies`, `competency_prerequisites`, `module_competencies`, `learner_competencies`), certificats internes (`certificates`, `certificate_verifications`, `certificate_revocations`), fonctions idempotentes serveur `issue_module_certificate`, `revoke_certificate`, `verify_certificate_public` | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
| `20261222120000_ai_and_adaptive.sql` | V0.5 | IA (`ai_provider_settings`, `ai_conversations`, `ai_messages`, `ai_usage_logs`, `ai_response_cache`), RAG vérifié (`document_embeddings`), correction ouverte (`grading_rubrics`, `grading_results`), répétition espacée (`flashcards`, `revision_schedules`, `learning_recommendations`) | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
| `20261222130000_level1_exams_and_certificates.sql` | V1.0 | Extension `assessment_scope` (`semester`, `level`), colonnes `semester_id`/`level_id`, fonction idempotente serveur `issue_level_certificate` | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
| `20261222150000_workshops_and_v2.sql` | V2.0 | Table `professional_workshops` (ateliers professionnels numériques persistants avec isolation RLS stricte) | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
| `20261224100000_master_and_virtual_lab.sql` | V3.0 | Tables `simulations`, `simulation_scenarios`, `simulation_answer_keys` (admin-only), `simulation_attempts`, `professional_projects`, RPC `submit_simulation_attempt` | **Appliquée** sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`) |
