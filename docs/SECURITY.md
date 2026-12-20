# Stratégie de sécurité et confidentialité

Référentiels : OWASP Top 10 (2021), OWASP ASVS (niveau 1 visé, niveau 2 pour évaluations/certificats), OWASP Top 10 for LLM Applications (V0.5).

## 1. Authentification et sessions
- Supabase Auth ; cookies httpOnly/secure/sameSite via `@supabase/ssr` ; validation de session côté serveur avec `getUser()` (pas uniquement `getSession()`).
- Vérification d'email obligatoire avant accès à l'espace apprenant.
- Politique de mot de passe (longueur ≥ 10, protection contre mots de passe divulgués si disponible sur l'offre).
- Limitation de débit Auth (paramètres Supabase) + limitation applicative sur les actions sensibles.

## 2. Autorisation
- Contrôle d'accès **côté serveur** à chaque action ; l'interface masquée n'est jamais une protection.
- RLS activée sur toutes les tables ; tests automatisés d'isolation (utilisateur A ne lit/modifie pas B).
- Rôles privilégiés attribués uniquement par `super_admin` via fonction contrôlée ; premier `super_admin` créé par script SQL manuel exécuté par le propriétaire.
- Routes `/admin/*` : middleware + vérification serveur du rôle dans chaque page/action.

## 3. Secrets
- `.env*` dans `.gitignore` ; seul `.env.example` versionné.
- `SUPABASE_SERVICE_ROLE_KEY` : serveur uniquement (`import "server-only"`), variables Vercel par environnement.
- Scan des secrets en CI (gitleaks ou équivalent gratuit) — à ajouter V0.1.

## 4. Données et entrées
- Validation Zod serveur de toutes les entrées ; requêtes paramétrées (client Supabase) ; aucun SQL dynamique non échappé.
- Contenus rendus sans `dangerouslySetInnerHTML` non assaini ; Markdown restreint + sanitisation.
- En-têtes : CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors.

## 5. Évaluations (V0.3)
Réponses correctes jamais transmises avant soumission ; notation serveur ; résultats non modifiables par l'apprenant (aucune policy update) ; transactions ; anti double-soumission ; version exacte des questions conservée ; événements suspects dans `security_events`.

## 6. Certificats (V0.4)
Émission serveur uniquement, idempotente ; code public aléatoire (≥ 128 bits) ; page de vérification exposant le minimum (intitulé, date, statut, nom seulement si l'apprenant l'a autorisé) ; révocation tracée.

## 7. IA (V0.5)
Séparation instructions/données, contenu utilisateur traité comme non fiable, sorties structurées validées, outils non exposés, quotas, journalisation sans données sensibles superflues, aucune clé côté client.

## 8. Confidentialité
Minimisation ; finalités documentées dans la politique de confidentialité ; droit d'accès, d'export et de suppression (suppression de compte = anonymisation des journaux nécessaires à l'intégrité des certificats). Conformité visée : RGPD comme référence de bonnes pratiques ; loi burkinabè n°001-2021/AN sur la protection des données personnelles **[à vérifier]**.

## 9. Dépendances et supervision
`npm audit` en CI, Dependabot (gratuit sur GitHub), revue des journaux Vercel/Supabase ; sauvegardes : l'offre gratuite Supabase n'inclut pas de sauvegardes automatiques gérées → export `pg_dump` planifié à définir (voir risques).
