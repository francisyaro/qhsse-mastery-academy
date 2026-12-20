# Feuille de route

| Version | Objectif | Dépend de | Statut |
|---|---|---|---|
| V0.0 | Cadrage, documentation, benchmark | — | **Terminée — en attente de validation** |
| V0.1 | Fondations techniques, authentification, rôles, onboarding, pages publiques, espace apprenant, admin minimal, préproduction | V0.0 validée ; accès GitHub/Vercel/Supabase fournis | Non commencée |
| V0.2 | 3 modules exemplaires (QHSSE-101/102/103), lecteur, progression, notes, favoris, glossaire, bibliographie, admin contenus | V0.1 | Non commencée |
| V0.3 | Moteur d'évaluation objectif côté serveur, remédiation, déblocage | V0.2 | Non commencée |
| V0.4 | Compétences, certificats PDF + QR, vérification publique, passeport | V0.3 | Non commencée |
| V0.5 | IA (tuteur, RAG, correction ouverte), adaptatif, répétition espacée, planificateur, maîtrise des coûts | V0.4 + budget IA autorisé | Non commencée |
| V1.0 | Niveau 1 complet (2 semestres), examens, certificat de niveau | V0.5 (ou V0.4 si IA différée) | Non commencée |
| V2.1–2.4 | Niveaux 2 et 3, ateliers professionnels, projet de fin de niveau | V1.0 | Non commencée |
| V3.1–3.5 | Niveaux 4 et 5, laboratoire virtuel, entreprise virtuelle, projet de recherche | V2.4 | Non commencée |
| V4.1–4.5 | Préparation NEBOSH IGC, Diploma, IOSH, audit ISO, Exam Coach, orientation | V3.5 (IGC possible plus tôt après N3) | Non commencée |
| V5.1–5.6 | Niveau 7, Career Simulator, QHSSE Africa, PWA hors ligne, multi-organisations, industrialisation | V4.5 | Non commencée |

Les critères d'acceptation détaillés de chaque version sont ceux du prompt maître (conservés comme référence) ; ceux de V0.1 sont repris dans `SPECIFICATIONS.md §5`.

## Plan d'implémentation V0.1 (proposé)
1. Init Next.js + TS strict + Tailwind + shadcn/ui + ESLint/Prettier + Vitest + Playwright ; `git init` ; `.env.example`.
2. Layouts : public, auth, apprenant, admin ; thème clair/sombre ; design tokens.
3. Clients Supabase (`server`, `client`, `admin` server-only) + middleware de session.
4. Migration `0001_identity.sql` (+ tests RLS).
5. Auth complète (inscription, vérif. email, connexion, reset, déconnexion, suppression).
6. Onboarding (RHF + Zod) → `learner_preferences`.
7. Pages publiques (contenu rédigé, honnête sur l'état du produit).
8. Espace apprenant (états vides explicites).
9. Admin minimal (utilisateurs, rôles, journal d'audit).
10. CI GitHub Actions ; tests unitaires/E2E critiques.
11. Après autorisation : dépôt GitHub **privé**, projets Supabase (dev/staging gratuits), Vercel Hobby, déploiement Preview, recette sur l'URL réelle.
12. Rapport de livraison, tag `v0.1.0` après validation.
