# État du projet

- **Version actuelle** : V0.4 — Certificats internes et passeport de compétences (**livrée en préproduction, en attente de validation utilisateur avant tag `v0.4.0`**)
- **Dernière version validée** : V0.3 (`v0.3.0`)
- **Date** : 2026-12-22

## Terminé (V0.4)
- Tag `v0.3.0` posé et poussé sur GitHub.
- Migration SQL `20261222110000_competencies_and_certificates.sql` appliquée sur `qhsse-mastery-academy-staging` (`cxizfcmxfzeikkgcylsk`).
- Référentiel de 8 compétences (typées `knowledge`, `simulated_skill`, `field_required`) et 4 prérequis peuplé via `scripts/seed-v04.ts`.
- Générateur PDF A4 paysage + QR code (`pdf-lib` + `qrcode`, Route Handler `/api/certificates/[publicCode]/pdf`), mention explicite de certificat interne de réussite.
- Émission idempotente côté serveur (`issue_module_certificate`), vérification publique à données minimales (`/verifier` et `/verifier/[publicCode]`), passeport de compétences (`/espace/passeport`), gestion des certificats (`/espace/certificats`) et révocation admin traçable (`/admin/certificats`).

## Derniers tests (2026-12-22)
- `npm.cmd run typecheck` : **RÉUSSI** (0 erreur).
- `npm.cmd run lint` : **RÉUSSI** (0 erreur, 0 avertissement).
- `npm.cmd run test` : **RÉUSSI** (6 fichiers, 15 tests dont génération PDF + QR code).
- `npm.cmd run build` : **RÉUSSI**.
- `node scripts/verify-rls.mjs` (Supabase staging réel) : **RÉUSSI** (7/7 assertions V0.4 : refus sans examen réussi, anti-falsification, émission serveur, idempotence, vérification publique anonyme avec nom masqué, révocation réservée aux admins).
- `npm.cmd run test:e2e` (Playwright navigateur) : **NON EXÉCUTÉ** (navigateurs Playwright non installés).

## Prochaine tâche prioritaire
Obtenir la validation utilisateur de V0.4 → poser le tag `v0.4.0` → discuter du budget/fournisseur IA avant d'engager **V0.5 — Intelligence artificielle et apprentissage adaptatif** (tuteur socratique, RAG sur sources vérifiées, correction ouverte avec seuil de confiance, répétition espacée et planificateur 2 400 h).
