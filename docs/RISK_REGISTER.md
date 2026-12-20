# Registre des risques et coûts

Échelle : Probabilité (P) et Impact (I) de 1 à 3 ; Criticité = P×I.

| ID | Risque | P | I | C | Mesures |
|---|---|---|---|---|---|
| R01 | Contenu scientifique ou réglementaire erroné | 2 | 3 | 6 | Sources niveau A/B, statuts, contrôles distincts, exclusion de la certification si non vérifié |
| R02 | Référence inventée (hallucination IA) | 2 | 3 | 6 | Interdiction de publier sans URL vérifiée ; contrôle de références systématique |
| R03 | Violation de droits d'auteur (normes ISO, INRS, NEBOSH) | 2 | 3 | 6 | Contenus originaux, citations courtes, renvois ; registre des licences |
| R04 | Confusion certificat interne / diplôme / qualification | 2 | 3 | 6 | Mentions permanentes, page dédiée, libellés de certificats |
| R05 | Fuite de données / défaut RLS | 2 | 3 | 6 | RLS + tests d'isolation automatisés, revue des policies |
| R06 | Exposition de la clé service_role | 1 | 3 | 3 | `server-only`, scan de secrets, variables par environnement |
| R07 | Triche / manipulation des résultats | 2 | 2 | 4 | Notation serveur, réponses non exposées, fonctions transactionnelles |
| R08 | Mise en pause Supabase gratuit après ~7 jours d'inactivité | 3 | 1 | 3 | Accepté en dev ; utilisation régulière ; documentation de reprise |
| R09 | Absence de sauvegardes gérées (offre gratuite) | 2 | 3 | 6 | `pg_dump` planifié (GitHub Actions + stockage privé) + test de restauration |
| R10 | Limites Vercel Hobby (usage **non commercial** uniquement) | 2 | 2 | 4 | OK en phase personnelle ; passage Pro obligatoire avant toute ouverture commerciale |
| R11 | Dérive de périmètre / ambition (V0→V5) | 3 | 2 | 6 | Validation stricte entre versions, backlog priorisé |
| R12 | Programmes NEBOSH évolutifs | 2 | 2 | 4 | Version et date de spécification stockées, revue avant publication |
| R13 | Coûts IA non maîtrisés | 2 | 2 | 4 | Quotas, cache, flag de désactivation, budget plafond validé |
| R14 | Environnement Windows restrictif (scripts bloqués, sandbox) | 3 | 1 | 3 | `npm.cmd`, documentation AGENTS.md |
| R15 | Volume de contenu sous-estimé (2 400 h) | 3 | 2 | 6 | Qualité > quantité ; production module par module |

## Coûts potentiels (relevés 2026-12-20, sources secondaires — à confirmer sur les pages tarifaires officielles)
| Service | Offre gratuite | Limites notables | Coût si dépassement |
|---|---|---|---|
| GitHub | Gratuit (dépôts privés illimités, Actions avec quota de minutes) | Protection de branches sur dépôt privé limitée selon l'offre | Offre Team payante |
| Vercel Hobby | Gratuit | Non commercial ; ~100 Go transfert, 1 M invocations/mois ; pause si dépassement | Pro (payant par membre) |
| Supabase Free | Gratuit | 2 projets actifs, 500 Mo DB, 1 Go stockage, 5 Go egress, 50 000 MAU, pause après inactivité, pas de sauvegardes gérées | Pro (abonnement mensuel + usage) |
| Email Auth | Serveur SMTP Supabase intégré (fortement limité en débit) | Suffisant en test ; SMTP dédié recommandé ensuite | Resend/Brevo offres gratuites possibles |
| IA (V0.5) | — | Facturation à l'usage selon fournisseur | **Budget à autoriser** |
| Nom de domaine | — | `*.vercel.app` gratuit | ~10–20 €/an (optionnel) |

**Dépenses engagées à ce jour : 0 €.** Aucune ressource externe créée.
