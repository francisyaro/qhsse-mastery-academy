# Cahier des charges (spécifications)

## 1. Périmètre global
Plateforme web responsive (puis PWA) d'autoformation QHSSE. Périmètre détaillé par version dans `ROADMAP.md`. Ce document fixe les exigences transverses et le périmètre **V0.1** en détail.

## 2. Rôles
| Rôle | Droits |
|---|---|
| `learner` | Ses propres données, catalogue publié, ses tentatives/certificats |
| `admin` | Gestion des contenus, consultation des utilisateurs, journal d'audit (lecture) |
| `super_admin` | Gestion des rôles, paramètres système, feature flags |
Futurs : `content_reviewer`, `org_admin`, `org_manager` (V5.5).
Attribution : seul `super_admin` (ou script serveur initial) peut attribuer un rôle privilégié ; tout changement est journalisé.

## 3. Exigences fonctionnelles V0.1
- **F-AUTH** : inscription email/mot de passe, vérification d'email, connexion, déconnexion, réinitialisation, sessions (cookies httpOnly via `@supabase/ssr`), protection des routes par middleware **et** vérification serveur, suppression de compte (avec confirmation), Google OAuth optionnel (flag).
- **F-ONBOARD** : questionnaire de première connexion (niveau académique, expérience, connaissances, objectifs, domaines, disponibilité hebdomadaire, langue, qualifications visées, dates cibles) ; modifiable ensuite.
- **F-PUBLIC** : accueil, présentation, catalogue (statique en V0.1, indiquant « en préparation »), méthode pédagogique, certificats internes (explication de leur valeur), contact (mailto en V0.1 — pas de service d'envoi), confidentialité, CGU.
- **F-LEARNER** : tableau de bord, profil, mes formations, mes résultats, mes certificats, paramètres. Les rubriques sans fonctionnalité affichent un état vide explicite.
- **F-ADMIN** : liste des utilisateurs, gestion des rôles (super_admin), fiche utilisateur, journal des actions sensibles.

## 4. Exigences non fonctionnelles
- **Sécurité** : OWASP ASVS niveau 1 visé, RLS partout, voir `SECURITY.md`.
- **Accessibilité** : WCAG 2.2 AA visé (contraste, clavier, focus visible, libellés).
- **Performance** : LCP < 2,5 s sur 4G simulée pour les pages publiques.
- **Compatibilité** : derniers Chrome/Edge/Firefox/Safari, mobile ≥ 360 px.
- **Internationalisation** : français par défaut ; structure prête pour l'anglais (glossaire bilingue NEBOSH).
- **Confidentialité** : minimisation, export/suppression des données personnelles.
- **Maintenabilité** : TS strict, lint sans erreur, tests sur la logique critique.

## 5. Critères d'acceptation V0.1
Repris de la demande : création de compte, vérification email, connexion/déconnexion, réinitialisation, profil complété, accès tableau de bord, isolation entre utilisateurs (test explicite), routes admin protégées (test), build OK, tests critiques OK, préproduction accessible.

## 6. Paramétrage personnel (moteur de planification, V0.5 pour le calcul complet)
Entrées : volume total (2 400 h par défaut), heures/semaine (ex. 38), date de début, dates cibles, domaines prioritaires.
Sorties : durée estimée, heures restantes, charge hebdomadaire, objectif quotidien, créneaux de révision (≈ 15–20 % du temps), examens, semaines de consolidation. La progression reste conditionnée à la maîtrise, jamais à la date.
