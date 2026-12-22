import type { ModuleSeed } from "../v02/types.ts";

export interface LevelPlacedModule extends ModuleSeed {
  levelCode: "N2" | "N3";
  semesterCode: string;
  ueCode: string;
}

export const LEVEL2_MODULES: LevelPlacedModule[] = [
  {
    levelCode: "N2",
    semesterCode: "N2-S1",
    ueCode: "N2-S1-UE01",
    code: "QHSSE-201",
    title: "Évaluation des risques professionnels (DUERP & unités de travail)",
    summary:
      "Conduire une évaluation structurée des risques par unité de travail : découpage, inventaire des dangers, cotation initiale et résiduelle, planification annuelle de prévention et mise à jour.",
    prerequisites: ["Validation du Niveau 1 (ou QHSSE-102)."],
    learningObjectives: [
      { code: "Q201-O1", bloomLevel: 3, text: "Découper une organisation en unités de travail homogènes d'exposition." },
      { code: "Q201-O2", bloomLevel: 4, text: "Calculer une criticité initiale et résiduelle et arbitrer un plan d'action priorisé." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q201-1", label: "Construire et mettre à jour un registre d'évaluation des risques par unité de travail", nature: "simulated_skill" },
      { code: "COMP-Q201-2", label: "Animer une évaluation participative des risques sur site réel", nature: "field_required" },
    ],
    estimatedHours: 35,
    confidenceLevel: "A",
    referenceCodes: ["EU-OSHA-RA", "INRS-PGP", "ILO-OSH-2001"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-201-C01",
        title: "1. Découpage en unités de travail et cotation résiduelle",
        summary: "Structurer l'évaluation des risques pour qu'elle devienne un outil vivant de pilotage.",
        segments: [
          {
            code: "QHSSE-201-C01-S01",
            title: "De l'unité de travail au plan d'action priorisé",
            objective: "Définir une unité de travail et évaluer l'efficacité réelle des barrières existantes.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Une unité de travail (UT) regroupe un ensemble de postes ou de situations présentant des expositions similaires (ex. : UT Maintenance mécanique, UT Quai logistique, UT Laboratoire). L'évaluation des risques s'appuie sur le travail réel, distingue le risque brut (sans barrière) du risque résiduel (compte tenu des mesures réellement efficaces sur le terrain) et doit être révisée au moins une fois par an ou lors de tout changement technique/organisationnel majeur ou accident.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Risque résiduel",
                prompt: "Une procédure écrite existe mais n'est pas appliquée en atelier faute de matériel adapté. Peut-on abaisser la cotation de probabilité grâce à cette procédure ?",
                guidance: "Non : seule une mesure effectivement en place, vérifiée et appliquée sur le terrain réduit réellement le risque résiduel.",
              },
            ],
            synthesis: "Un registre d'évaluation des risques n'a de valeur que s'il reflète le terrain réel et pilote un plan d'action suivi.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N2",
    semesterCode: "N2-S1",
    ueCode: "N2-S1-UE01",
    code: "QHSSE-202",
    title: "Hygiène industrielle, toxicologie et métrologie",
    summary:
      "Interpréter des mesurages d'exposition professionnelle : stratégie de prélèvement, VLEP-8h et VLCT, indice d'exposition I = C / VLEP et effet cumulatif des mélanges.",
    prerequisites: ["QHSSE-104, QHSSE-106, QHSSE-109, QHSSE-114."],
    learningObjectives: [
      { code: "Q202-O1", bloomLevel: 3, text: "Calculer un indice d'exposition simple (I = C / VLEP) et un indice additif pour un mélange de solvants." },
      { code: "Q202-O2", bloomLevel: 4, text: "Interpréter un rapport de métrologie et prescrire des actions de maîtrise." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q202-1", label: "Interpréter des résultats de métrologie d'exposition chimique et calculer les indices VLEP", nature: "knowledge" },
      { code: "COMP-Q202-2", label: "Réaliser des prélèvements atmosphériques normés sur le terrain", nature: "field_required" },
    ],
    estimatedHours: 40,
    confidenceLevel: "A",
    referenceCodes: ["INRS-CHIM", "NIOSH-HOC", "WHO-OSH"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-202-C01",
        title: "1. Indice d'exposition et mélanges de polluants",
        summary: "Comparer une concentration mesurée aux valeurs limites (VLEP-8h / VLCT).",
        segments: [
          {
            code: "QHSSE-202-C01-S01",
            title: "Calcul de l'indice d'exposition et règle d'additivité",
            objective: "Calculer I = C/VLEP pour une substance seule et Σ(Ci/VLEPi) pour un mélange à effets additifs.",
            bloomLevel: 3,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "formula",
                expression: "I = C / VLEP   |   Mélange additif : I_total = C1/VLEP1 + C2/VLEP2 + ... ≤ 1",
                explanation: "Si I > 1, la valeur limite est dépassée : une action corrective immédiate s'impose. En pratique, un seuil d'alerte interne à 0,5 (50 % de la VLEP) déclenche déjà un renforcement des contrôles.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Mélange de deux solvants",
                prompt: "Dans un atelier, on mesure 40 mg/m³ de solvant A (VLEP = 100 mg/m³) et 140 mg/m³ de solvant B (VLEP = 200 mg/m³), aux effets neurotoxiques additifs. L'indice global dépasse-t-il 1 ?",
                guidance: "I_total = 40/100 + 140/200 = 0,4 + 0,7 = 1,1 > 1. Bien que chaque substance soit individuellement sous sa VLEP, l'exposition cumulée dépasse la limite !",
              },
            ],
            synthesis: "Ne jamais évaluer isolément deux toxiques ayant les mêmes effets sur le même organe cible : leur exposition cumulée peut dépasser le seuil acceptable.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N2",
    semesterCode: "N2-S1",
    ueCode: "N2-S1-UE02",
    code: "QHSSE-203",
    title: "Ergonomie et analyse de postes de travail",
    summary:
      "Analyser les déterminants des troubles musculo-squelettiques (TMS), évaluer la manutention manuelle, les postures contraignantes et concevoir des aménagements ergonomiques.",
    prerequisites: ["QHSSE-103, QHSSE-109."],
    learningObjectives: [
      { code: "Q203-O1", bloomLevel: 3, text: "Identifier les quatre facteurs biomécaniques clés des TMS (effort, répétitivité, posture, absence de récupération)." },
      { code: "Q203-O2", bloomLevel: 4, text: "Proposer un aménagement de poste réduisant les contraintes physiques à la source." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q203-1", label: "Analyser un poste de travail sous l'angle ergonomique et proposer des aménagements", nature: "simulated_skill" },
    ],
    estimatedHours: 30,
    confidenceLevel: "A",
    referenceCodes: ["INRS-PGP", "EU-OSHA-RA"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-203-C01",
        title: "1. Biomécanique des TMS et aménagement de poste",
        summary: "Adapter le poste à la variabilité humaine plutôt que de former uniquement aux gestes.",
        segments: [
          {
            code: "QHSSE-203-C01-S01",
            title: "Facteurs de TMS et principes d'aménagement",
            objective: "Distinguer formation aux gestes/postures et suppression ergonomique des contraintes.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Les troubles musculo-squelettiques (lombalgies, tendinites, canal carpien) résultent de la combinaison de facteurs biomécaniques (efforts excessifs, gestes répétitifs, postures extrêmes bras au-dessus des épaules ou tronc penché), organisationnels (cadence imposée, manque de pauses) et psychosociaux (stress). L'approche ergonomique agit d'abord sur la mécanisation (tables élévatrices, potences, ventouses) et la hauteur de travail avant la formation gestes et postures.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Palettisation manuelle",
                prompt: "Des opérateurs soulèvent 400 cartons de 18 kg par poste depuis le sol jusqu'à 1,6 m. Quelle mesure technique réduit le plus efficacement le risque lombaire ?",
                guidance: "Installer une table élévatrice à niveau constant (ou un palettiseur/tube de levage à vide) pour maintenir la prise entre hanches et coudes sans flexion du tronc.",
              },
            ],
            synthesis: "La prévention durable des TMS repose sur la conception des postes et les aides mécaniques, jamais sur la seule injonction « pliez les genoux ».",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N2",
    semesterCode: "N2-S2",
    ueCode: "N2-S2-UE03",
    code: "QHSSE-204",
    title: "Risques physiques, électriques et mécaniques",
    summary:
      "Maîtriser les risques liés au bruit, aux vibrations (main-bras et corps entier), aux contraintes thermiques, à l'éclairage, aux machines et à la consignation des énergies (LOTO).",
    prerequisites: ["QHSSE-105."],
    learningObjectives: [
      { code: "Q204-O1", bloomLevel: 3, text: "Appliquer les étapes strictes d'une consignation des énergies (LOTO)." },
      { code: "Q204-O2", bloomLevel: 3, text: "Identifier les seuils et mesures de maîtrise pour bruit, vibrations et chaleur." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q204-1", label: "Prescrire les barrières techniques contre les risques physiques, électriques et mécaniques", nature: "knowledge" },
    ],
    estimatedHours: 35,
    confidenceLevel: "A",
    referenceCodes: ["INRS-BRUIT", "NIOSH-HOC", "INRS-PGP"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-204-C01",
        title: "1. Consignation des énergies (LOTO) et sécurité machines",
        summary: "Séparation, condamnation, dissipation et vérification d'absence d'énergie.",
        segments: [
          {
            code: "QHSSE-204-C01-S01",
            title: "Les 5 étapes incontournables de la consignation (LOTO)",
            objective: "Ordonner et appliquer les étapes de consignation électrique/hydraulique/pneumatique.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  "Séparation : couper toutes les sources d'énergie (électrique, hydraulique, pneumatique, thermique, gravitationnelle).",
                  "Condamnation : poser un cadenas personnel et une étiquette nominative sur chaque organe de coupure.",
                  "Dissipation / purge : décharger condensateurs, purger pressions résiduelles, caler mécaniquement les masses suspendues.",
                  "Vérification d'absence d'énergie (VAT / essai de démarrage à vide) : ne jamais supposer qu'un circuit est mort sans le vérifier.",
                  "Balisage et déconsignation contrôlée après retrait de tous les intervenants.",
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Oubli de VAT",
                prompt: "Un électricien ouvre un disjoncteur et commence à câbler sans effectuer de Vérification d'Absence de Tension (VAT). Quel risque court-il ?",
                guidance: "Erreur de circuit coupé, réalimentation par onduleur/groupe électrogène ou défaut mécanique du sectionneur → électrisation ou électrocution mortelle.",
              },
            ],
            synthesis: "La consignation LOTO avec cadenas personnel et vérification d'absence d'énergie est une règle vitale non négociable.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N2",
    semesterCode: "N2-S2",
    ueCode: "N2-S2-UE03",
    code: "QHSSE-205",
    title: "Risques chimiques CMR, biologiques et équipements de protection",
    summary:
      "Gérer les agents cancérogènes, mutagènes et reprotoxiques (CMR), les risques biologiques (groupes 1 à 4) et sélectionner rigoureusement EPC et EPI.",
    prerequisites: ["QHSSE-104, QHSSE-202."],
    learningObjectives: [
      { code: "Q205-O1", bloomLevel: 3, text: "Appliquer la priorité stricte de substitution et de système clos pour les agents CMR." },
      { code: "Q205-O2", bloomLevel: 2, text: "Classer les agents biologiques en 4 groupes de danger et définir les mesures de confinement." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q205-1", label: "Définir un plan de maîtrise adapté aux risques chimiques CMR et biologiques", nature: "knowledge" },
    ],
    estimatedHours: 30,
    confidenceLevel: "A",
    referenceCodes: ["INRS-CHIM", "UN-GHS", "WHO-OSH"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-205-C01",
        title: "1. Prévention spécifique des agents CMR et biologiques",
        summary: "Substitution obligatoire si techniquement possible, système clos et traçabilité.",
        segments: [
          {
            code: "QHSSE-205-C01-S01",
            title: "Maîtrise des produits CMR : tolérance zéro sur l'improvisation",
            objective: "Hiérarchiser les obligations face à un produit classé CMR catégorie 1A/1B.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Les agents Cancérogènes, Mutagènes ou toxiques pour la Reproduction (CMR, pictogramme SGH08 « Danger pour la santé ») imposent une démarche renforcée : recherche documentée de substitution en priorité absolue ; si impossible, travail en système clos ; à défaut, captage à la source maximal, réduction du nombre de travailleurs exposés, suivi médical renforcé et interdiction d'exposition pour certains publics protégés.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Agent biologique",
                prompt: "Citez deux barrières collectives et deux barrières individuelles dans un laboratoire d'analyses médicales manipulant des échantillons sanguins.",
                guidance: "Collectives : poste de sécurité microbiologique (PSM), collecteurs rigides DASRI pour objets piquants/coupants. Individuelles : gants jetables adaptés, blouse fermée / lunettes anti-projections.",
              },
            ],
            synthesis: "Face aux CMR et aux agents biologiques, la substitution, le confinement et l'hygiène stricte priment sur tout le reste.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N2",
    semesterCode: "N2-S2",
    ueCode: "N2-S2-UE04",
    code: "QHSSE-206",
    title: "Prévention incendie, inspection et gestion des déchets",
    summary:
      "Maîtriser le triangle du feu, les classes de feux (A, B, C, D, F), le choix des agents extincteurs, l'organisation de l'évacuation et la traçabilité des déchets dangereux.",
    prerequisites: ["QHSSE-103, QHSSE-112."],
    learningObjectives: [
      { code: "Q206-O1", bloomLevel: 2, text: "Associer chaque classe de feu (A, B, C, D, F) à l'agent extincteur adapté et aux erreurs dangereuses." },
      { code: "Q206-O2", bloomLevel: 3, text: "Structurer le tri, le stockage sur rétention et le bordereau de suivi des déchets dangereux." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q206-1", label: "Concevoir les mesures de prévention incendie et la gestion réglementaire des déchets", nature: "knowledge" },
    ],
    estimatedHours: 30,
    confidenceLevel: "A",
    referenceCodes: ["INRS-PGP", "ISO-14001-2015"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-206-C01",
        title: "1. Triangle du feu, classes de feux et moyens d'extinction",
        summary: "Supprimer un côté du triangle du feu et choisir le bon extincteur.",
        segments: [
          {
            code: "QHSSE-206-C01-S01",
            title: "Classes de feux A, B, C, D, F et choix de l'extincteur",
            objective: "Sélectionner l'extincteur adapté et éviter l'eau sur feu d'huile ou d'installation électrique sous tension.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "table",
                caption: "Classes de feux et agents extincteurs principaux",
                headers: ["Classe", "Combustible", "Agents adaptés", "À proscrire"],
                rows: [
                  ["A", "Solides (bois, papier, carton)", "Eau pulvérisée (+ additif), poudre ABC", "—"],
                  ["B", "Liquides ou solides liquéfiables (essence, solvants)", "Mousse, CO2, poudre ABC/BC", "Eau en jet plein (étale le feu)"],
                  ["C", "Gaz (butane, propane, méthane)", "Couper l'arrivée de gaz en priorité ; poudre", "Éteindre sans couper la fuite (risque d'explosion)"],
                  ["D", "Métaux (magnésium, sodium, aluminium en poudre)", "Poudres spéciales classe D, sable sec", "Eau (réaction violente / hydrogène)"],
                  ["F", "Huiles et graisses de cuisson", "Extincteur spécifique classe F, couverture", "Eau (projection explosive de graisse)"],
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Feu d'armoire électrique",
                prompt: "Quel extincteur privilégier sur un début de feu dans une armoire électrique afin d'éviter l'électrisation et d'endommager le matériel ?",
                guidance: "Le dioxyde de carbone (CO2) : il agit par étouffement sans conduire l'électricité et ne laisse aucun résidu corrosif.",
              },
            ],
            synthesis: "Prévenir l'incendie commence par la séparation combustibles/sources d'ignition, le permis de feu, l'entretien des extincteurs et des exercices d'évacuation réguliers.",
          },
        ],
      },
    ],
  },
];
