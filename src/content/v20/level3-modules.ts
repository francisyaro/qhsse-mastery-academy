import type { LevelPlacedModule } from "./level2-modules.ts";

export const LEVEL3_MODULES: LevelPlacedModule[] = [
  {
    levelCode: "N3",
    semesterCode: "N3-S1",
    ueCode: "N3-S1-UE01",
    code: "QHSSE-301",
    title: "Systèmes de management intégrés (ISO 9001, 14001, 45001)",
    summary:
      "Structurer un Système de Management Intégré (SMI) autour de la structure harmonisée ISO (clauses 4 à 10) : contexte, parties intéressées, leadership, planification, support, maîtrise opérationnelle, évaluation et amélioration.",
    prerequisites: ["Niveau 2 (ou QHSSE-111, QHSSE-112)."],
    learningObjectives: [
      { code: "Q301-O1", bloomLevel: 2, text: "Expliquer l'architecture commune des chapitres 4 à 10 (structure harmonisée ISO) et son lien avec le PDCA." },
      { code: "Q301-O2", bloomLevel: 4, text: "Intégrer les processus communs (revue de direction, audits, gestion documentaire, non-conformités) sans doublons." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q301-1", label: "Concevoir l'architecture d'un Système de Management Intégré QSE selon la structure harmonisée ISO", nature: "knowledge" },
    ],
    estimatedHours: 40,
    confidenceLevel: "A",
    referenceCodes: ["ISO-9001-2015", "ISO-14001-2015", "ISO-45001-2018", "ILO-OSH-2001"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-301-C01",
        title: "1. Structure harmonisée ISO (clauses 4 à 10) et intégration",
        summary: "Relier chaque chapitre ISO au cycle PDCA.",
        segments: [
          {
            code: "QHSSE-301-C01-S01",
            title: "De la clause 4 à la clause 10 : la colonne vertébrale du SMI",
            objective: "Associer les chapitres 4–10 aux phases Plan, Do, Check, Act.",
            bloomLevel: 3,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "table",
                caption: "Correspondance structure harmonisée ISO (9001 / 14001 / 45001) et cycle PDCA",
                headers: ["Chapitre", "Intitulé général", "Phase PDCA"],
                rows: [
                  ["4", "Contexte de l'organisme et parties intéressées", "PLAN"],
                  ["5", "Leadership (et participation des travailleurs en 45001)", "Cœur du système"],
                  ["6", "Planification (risques, opportunités, objectifs)", "PLAN"],
                  ["7 & 8", "Support (ressources, compétences, doc) & Réalisation / Maîtrise opérationnelle", "DO"],
                  ["9", "Évaluation des performances (indicateurs, audit interne, revue de direction)", "CHECK"],
                  ["10", "Amélioration (non-conformités, actions correctives, amélioration continue)", "ACT"],
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Bénéfice de l'intégration",
                prompt: "Citez deux processus qu'une PME a intérêt à unifier dans un SMI plutôt que de les dupliquer en trois systèmes séparés.",
                guidance: "La revue de direction annuelle, la gestion documentaire, le programme d'audits internes et le registre unique des non-conformités / actions correctives.",
              },
            ],
            synthesis: "La structure harmonisée ISO facilite l'intégration QSE autour d'une gouvernance unique et lisible.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N3",
    semesterCode: "N3-S1",
    ueCode: "N3-S1-UE01",
    code: "QHSSE-302",
    title: "Méthodes d'analyse des risques : HIRA, JSA et AMDEC",
    summary:
      "Déployer les méthodes opérationnelles d'analyse des risques avant tâche (JSA/AST), d'identification systématique (HIRA) et d'analyse des modes de défaillance (AMDEC / IPR = G × O × D).",
    prerequisites: ["QHSSE-201."],
    learningObjectives: [
      { code: "Q302-O1", bloomLevel: 3, text: "Construire une Job Safety Analysis (JSA) étape par étape pour une tâche critique." },
      { code: "Q302-O2", bloomLevel: 3, text: "Calculer l'Indice de Priorité des Risques (IPR = Gravité × Occurrence × Détectabilité) en AMDEC." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q302-1", label: "Appliquer HIRA, JSA et AMDEC pour maîtriser des opérations techniques critiques", nature: "simulated_skill" },
    ],
    estimatedHours: 35,
    confidenceLevel: "A",
    referenceCodes: ["EU-OSHA-RA", "NIOSH-HOC"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-302-C01",
        title: "1. JSA (Analyse Sécuritaire de Tâche) et AMDEC",
        summary: "Choisir la bonne méthode entre tâche ponctuelle et défaillance d'équipement.",
        segments: [
          {
            code: "QHSSE-302-C01-S01",
            title: "Calcul de l'IPR en AMDEC et étapes d'une JSA",
            objective: "Calculer IPR = G × O × D et structurer une JSA en 3 colonnes (étapes, dangers, barrières).",
            bloomLevel: 3,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "formula",
                expression: "IPR (AMDEC) = Gravité (G) × Occurrence (O) × Non-Détectabilité (D)",
                explanation: "G, O et D sont cotés sur des échelles définies (ex. 1 à 10). Plus D est élevé, plus la défaillance est difficile à détecter avant le dommage.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Calcul d'IPR",
                prompt: "Sur une vanne de sécurité, un mode de défaillance (blocage fermé) est coté G = 8, O = 3, D = 5. Calculez son IPR.",
                guidance: "IPR = 8 × 3 × 5 = 120. Un capteur de position asservi abaisserait D (meilleure détection) et une maintenance préventive abaisserait O.",
              },
            ],
            synthesis: "La JSA sécurise une tâche humaine étape par étape ; l'AMDEC analyse méthodiquement les défaillances techniques et leurs effets.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N3",
    semesterCode: "N3-S1",
    ueCode: "N3-S1-UE02",
    code: "QHSSE-303",
    title: "Analyse des accidents et méthode de l'arbre des causes",
    summary:
      "Conduire une enquête d'accident rigoureuse selon la méthode INRS de l'arbre des causes : recueil de faits objectifs, construction graphique (enchaînement, conjonction, disjonction) et définition de barrières durables.",
    prerequisites: ["QHSSE-103, QHSSE-201."],
    learningObjectives: [
      { code: "Q303-O1", bloomLevel: 3, text: "Distinguer un fait observable d'une interprétation ou d'un jugement de valeur." },
      { code: "Q303-O2", bloomLevel: 4, text: "Construire un arbre des causes à partir du fait ultime en remontant par la question « Qu'a-t-il fallu pour que... ? »." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q303-1", label: "Construire un arbre des causes factuel et en déduire des mesures de prévention efficaces", nature: "simulated_skill" },
    ],
    estimatedHours: 35,
    confidenceLevel: "A",
    referenceCodes: ["INRS-PGP", "ILO-OSH-2001"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-303-C01",
        title: "1. Recueil des faits et construction logique de l'arbre",
        summary: "Comprendre pour prévenir, jamais pour rechercher un coupable.",
        segments: [
          {
            code: "QHSSE-303-C01-S01",
            title: "Faits vs interprétations et les 3 liens logiques",
            objective: "Éliminer les jugements subjectifs et relier les faits antécédents au fait ultime.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "La méthode de l'arbre des causes part du fait ultime (la blessure ou l'événement final) et remonte systématiquement en posant deux questions : « Qu'a-t-il fallu pour que ce fait se produise ? » et « Est-ce nécessaire et suffisant ? ». On utilise trois liens : l'enchaînement (un fait X explique Y), la conjonction (il a fallu X1 ET X2 simultanément pour produire Y) et la disjonction (un même fait X produit deux conséquences Y1 et Y2).",
              },
              {
                type: "callout",
                kind: "warning",
                title: "Règle d'or de l'enquête",
                text: "« L'opérateur a été imprudent » est un jugement, jamais un fait. Un fait est vérifiable : « L'opérateur a utilisé une échelle de 3 m car l'échafaudage roulant était immobilisé en panne depuis 4 jours. »",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Identifier le type de lien",
                prompt: "Pour qu'un salarié glisse sur un sol huileux, il a fallu simultanément : (1) une fuite d'huile non nettoyée ET (2) le passage du salarié dans cette allée. De quel lien logique s'agit-il ?",
                guidance: "Une conjonction (ET) : la suppression d'un seul des deux faits (réparer la fuite / confiner) aurait empêché l'accident.",
              },
            ],
            synthesis: "Un arbre des causes factuel révèle les facteurs organisationnels et techniques profonds sur lesquels bâtir des barrières durables.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N3",
    semesterCode: "N3-S2",
    ueCode: "N3-S2-UE03",
    code: "QHSSE-304",
    title: "Audit interne QHSSE (principes ISO 19011)",
    summary:
      "Préparer, conduire et restituer un audit interne de système de management : indépendance, échantillonnage, preuves objectives, rédaction de constats (NC majeure/mineure, point sensible) et suivi.",
    prerequisites: ["QHSSE-301."],
    learningObjectives: [
      { code: "Q304-O1", bloomLevel: 2, text: "Expliquer les principes d'audit (intégrité, impartialité, approche fondée sur les preuves et les risques)." },
      { code: "Q304-O2", bloomLevel: 4, text: "Rédiger un constat de non-conformité complet (exigence, fait prouvé, écart)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q304-1", label: "Préparer un plan d'audit interne et formuler des constats fondés sur des preuves", nature: "simulated_skill" },
      { code: "COMP-Q304-2", label: "Conduire des entretiens d'audit interne en entreprise réelle", nature: "field_required" },
    ],
    estimatedHours: 35,
    confidenceLevel: "A",
    referenceCodes: ["ISO-9001-2015", "ISO-45001-2018", "ILO-OSH-2001"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-304-C01",
        title: "1. Preuves objectives et rédaction d'une non-conformité",
        summary: "Un constat d'audit est toujours rattaché à un critère et à une preuve vérifiable.",
        segments: [
          {
            code: "QHSSE-304-C01-S01",
            title: "Structure d'un constat d'audit : Critère, Preuve, Écart",
            objective: "Distinguer non-conformité majeure, non-conformité mineure et piste d'amélioration.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Un auditeur interne ne doit jamais auditer son propre travail (principe d'indépendance). Tout écart formulé repose sur trois éléments factuels : le critère d'audit (exigence de la norme, de la loi ou procédure interne), la preuve objective observée (enregistrement, entretien corroboré, observation terrain) et l'énoncé précis de l'écart. Une non-conformité majeure révèle une absence totale ou une défaillance systémique compromettant l'efficacité du système ou la sécurité.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Qualifier un écart",
                prompt: "Lors d'un audit, aucun extincteur du site n'a été vérifié depuis 3 ans et 2 extincteurs sont vides. S'agit-il d'une piste d'amélioration ou d'une non-conformité majeure ?",
                guidance: "D'une non-conformité majeure (défaillance systémique d'une exigence réglementaire et de sécurité critique).",
              },
            ],
            synthesis: "L'audit interne évalue la conformité et l'efficacité réelle du système ; son objectif est l'amélioration, non le piège.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N3",
    semesterCode: "N3-S2",
    ueCode: "N3-S2-UE03",
    code: "QHSSE-305",
    title: "Veille réglementaire, gestion documentaire, plans de prévention et urgence",
    summary:
      "Piloter la conformité réglementaire, maîtriser les versions documentaires, encadrer la coactivité avec les sous-traitants (plan de prévention) et préparer les plans d'urgence.",
    prerequisites: ["QHSSE-113, QHSSE-301."],
    learningObjectives: [
      { code: "Q305-O1", bloomLevel: 3, text: "Structurer un plan de prévention avant l'intervention d'une entreprise extérieure (inspection commune préalable)." },
      { code: "Q305-O2", bloomLevel: 3, text: "Organiser un plan d'urgence (alerte, évacuation, point de rassemblement, exercices périodiques)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q305-1", label: "Piloter la maîtrise documentaire, les plans de prévention coactivité et les plans d'urgence", nature: "simulated_skill" },
    ],
    estimatedHours: 30,
    confidenceLevel: "A",
    referenceCodes: ["ILO-C155", "ILO-OSH-2001", "ISO-45001-2018"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-305-C01",
        title: "1. Coactivité et plan de prévention",
        summary: "Maîtriser les risques d'interférence entre entreprise utilisatrice et sous-traitants.",
        segments: [
          {
            code: "QHSSE-305-C01-S01",
            title: "Inspection commune préalable et risques d'interférence",
            objective: "Identifier les risques spécifiques nés de la présence simultanée de deux entreprises sur un même site.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "De nombreux accidents graves surviennent lors d'interventions d'entreprises extérieures (maintenance, BTP, nettoyage) par méconnaissance des lieux ou interférence entre activités. Avant tout démarrage, une inspection commune préalable sur le terrain permet d'analyser les risques d'interférence, de formaliser le plan de prévention (consignes, zones balisées, permis, secours) et d'accueillir les intervenants.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Risque d'interférence",
                prompt: "Un prestataire soude en hauteur au-dessus d'une zone où des magasiniers manipulent des solvants. Quel est le risque d'interférence et la mesure prioritaire ?",
                guidance: "Projection d'étincelles sur des vapeurs inflammables (incendie/explosion). Mesure prioritaire : décaler les activités dans le temps ou l'espace (supprimer la coactivité) + permis de feu + consignation de zone.",
              },
            ],
            synthesis: "La coactivité se maîtrise avant l'arrivée des intervenants par une inspection commune terrain et des règles claires partagées.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N3",
    semesterCode: "N3-S2",
    ueCode: "N3-S2-UE04",
    code: "QHSSE-306",
    title: "Indicateurs QHSSE et Projet de fin de niveau 3 (Chargé QHSSE)",
    summary:
      "Construire un tableau de bord équilibré (indicateurs proactifs et réactifs) et réaliser le projet multidisciplinaire de fin de Licence 3 interne sur une entreprise industrielle fictive.",
    prerequisites: ["Validation recommandée de QHSSE-201 à QHSSE-305."],
    learningObjectives: [
      { code: "Q306-O1", bloomLevel: 4, text: "Combiner indicateurs réactifs (TF, TG, NC) et proactifs (taux de clôture d'actions, audits réalisés, presqu'accidents traités)." },
      { code: "Q306-O2", bloomLevel: 5, text: "Réaliser un diagnostic QHSSE complet et un plan d'amélioration annuel sur une organisation fictive." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q306-1", label: "Concevoir un tableau de bord QHSSE et un plan d'amélioration multidisciplinaire (projet N3)", nature: "simulated_skill" },
    ],
    estimatedHours: 40,
    confidenceLevel: "B",
    referenceCodes: ["ILO-OSH-2001", "ISO-9001-2015", "ISO-14001-2015", "ISO-45001-2018"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-306-C01",
        title: "1. Projet multidisciplinaire — « Industries Agro-Énergie du Sahel » (entreprise fictive)",
        summary: "Étude de cas de fin de Niveau 3 mobilisant tous les ateliers professionnels.",
        segments: [
          {
            code: "QHSSE-306-C01-S01",
            title: "Dossier de synthèse — Diagnostic et feuille de route QHSSE 12 mois",
            objective: "Analyser les données fictives, diagnostiquer les failles SMI/SST/Environnement et utiliser les Ateliers professionnels (/espace/ateliers).",
            bloomLevel: 5,
            estimatedMinutes: 30,
            confidenceLevel: "B",
            contentBlocks: [
              {
                type: "callout",
                kind: "field_example",
                title: "Données fictives — Industries Agro-Énergie du Sahel (180 salariés)",
                text: "Site agro-industriel fictif (360 000 h travaillées/an) comprenant un atelier d'extraction par solvant, une chaufferie vapeur, un atelier maintenance et un entrepôt. Constats : 6 AT avec arrêt (216 jours perdus), indice d'exposition solvant mesuré à 1,25 × VLEP, aucune consignation LOTO cadenassée en maintenance, 3 sous-traitants intervenant sans plan de prévention écrit, rejets d'eaux de lavage non contrôlés et taux de clôture des actions d'audit interne à 35 %.",
              },
              {
                type: "exercise",
                title: "Travail de fin de niveau (à sauvegarder dans /espace/ateliers)",
                prompt: "1) Calculez TF et TG. 2) Identifiez les 3 non-conformités majeures immédiates. 3) Construisez la matrice de risques, l'arbre des causes d'un incident maintenance et le plan d'action priorisé dans l'espace Ateliers professionnels.",
                guidance: "1) TF = (6 × 1 000 000) / 360 000 ≈ 16,7 ; TG = (216 × 1 000) / 360 000 = 0,60. 2) Dépassement VLEP (1,25 > 1), absence de LOTO en maintenance, coactivité sous-traitants sans plan de prévention. 3) Utilisez l'atelier interactif /espace/ateliers pour enregistrer vos matrices, constats et plan d'action.",
              },
            ],
            synthesis: "Ce projet de fin de niveau démontre votre aptitude à piloter de façon cohérente les outils opérationnels d'un Chargé QHSSE, avant de passer l'examen final de Niveau 3.",
          },
        ],
      },
    ],
  },
];
