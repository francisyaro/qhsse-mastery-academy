# État du projet

- **Version actuelle** : V0.0 — Cadrage
- **Dernière version validée** : aucune
- **Date** : 2026-12-20

## Terminé
- Inspection de l'environnement local (voir ci-dessous).
- Benchmark (recherche web ; données NEBOSH/IOSH à confirmer sur sources primaires).
- 14 livrables de documentation + CHANGELOG + SESSION_HANDOVER.
- Dépôt Git local initialisé (aucun remote).

## En cours
- Validation du cadrage par l'utilisateur.

## Non commencé
- Tout le code applicatif (V0.1+).

## Environnement constaté (2026-12-20)
| Outil | État |
|---|---|
| Node.js | v26.15.0 |
| npm | 11.21.3 (utiliser `npm.cmd`, scripts PowerShell bloqués) |
| Git | 2.56.1, `user.name` = francisyaro |
| GitHub CLI | installé, **configuration inaccessible depuis le sandbox** → accès non vérifié |
| Vercel CLI | 69.4.0 installé, **accès non vérifié** (écriture du dossier de config refusée dans le sandbox) |
| Supabase CLI | non installé (utilisable via `npx supabase`) |
| Docker, pnpm | non installés |
| Python | non exécutable |

## Anomalies / blocages
- Accès GitHub, Vercel, Supabase **non vérifiés** : l'utilisateur doit confirmer ses comptes ou exécuter `gh auth status` et `vercel whoami` dans son terminal.

## Derniers tests
- Aucun test applicatif (pas de code). Aucun test déclaré réussi.

## Prochaine tâche prioritaire
Obtenir la validation de V0.0, puis démarrer V0.1 (TEC-01).
