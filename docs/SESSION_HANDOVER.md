# Passation de session

## Session 2026-12-22 — V0.4 Certificats internes et passeport de compétences
- **Travail effectué** :
  - Tag `v0.3.0` posé et poussé.
  - Migration `20261222110000_competencies_and_certificates.sql` appliquée sur Supabase staging (`cxizfcmxfzeikkgcylsk`).
  - Peuplement du référentiel de 8 compétences et 4 liens de prérequis (`scripts/seed-v04.ts`).
  - Implémentation du générateur PDF + QR code (`pdf-lib`, `qrcode`), de `/api/certificates/[publicCode]/pdf`, de `/verifier` + `/verifier/[publicCode]`, de `/espace/certificats`, de `/espace/passeport` et de `/admin/certificats`.
  - Validation complète (`typecheck`, `lint`, `vitest` 15/15, `verify-rls.mjs` 7/7, `build`, push GitHub, déploiement Preview Vercel).
- **Prochaine étape** : après validation utilisateur, poser `v0.4.0` et valider les choix de fournisseur/budget IA pour V0.5 (couche d'abstraction multi-fournisseurs + repli sans IA).
