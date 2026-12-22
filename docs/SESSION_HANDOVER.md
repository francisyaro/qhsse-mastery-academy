# Passation de session

## Session 2026-12-22 — V1.0 Parcours Licence 1 complet
- **Travail effectué** :
  - Tag `v0.5.0` posé et poussé.
  - Migration `20261222130000_level1_exams_and_certificates.sql` appliquée sur Supabase staging (`cxizfcmxfzeikkgcylsk`).
  - Rédaction, validation Zod et peuplement des 12 nouveaux modules (`QHSSE-104` à `QHSSE-115`), 6 UE, 2 semestres, 15 nouvelles questions, examens semestriels (`EXAM-N1-S1`, `EXAM-N1-S2`) et examen final Niveau 1 (`EXAM-N1-FINAL`).
  - Support complet du Certificat interne de Niveau 1 (`issue_level_certificate`, UI `/espace/certificats`, vérification publique `/verifier`).
  - Validation complète (`typecheck`, `lint`, `vitest` 20/20, `verify-rls.mjs` 5/5, `build`, push GitHub, déploiement Preview Vercel).
- **Prochaine étape** : après validation utilisateur, poser `v1.0.0` et lancer **V2.0 — Parcours Licence 2 & Licence 3**.
