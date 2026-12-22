import type { ModuleSeed } from "../v02/types.ts";

export interface PlacedModuleSeed extends ModuleSeed {
  semesterCode: "N1-S1" | "N1-S2";
  ueCode: string;
}

export const SEMESTER1_NEW_MODULES: PlacedModuleSeed[] = [
  // =========================================================================
  // UE02 — Sciences fondamentales appliquées I
  // =========================================================================
  {
    semesterCode: "N1-S1",
    ueCode: "N1-S1-UE02",
    code: "QHSSE-104",
    title: "Chimie appliquée au QHSSE",
    summary:
      "Comprendre les propriétés physico-chimiques à l'origine des dangers chimiques : états de la matière, pH et corrosivité, réactions incompatibles, classification SGH/CLP et lecture opérationnelle d'une Fiche de Données de Sécurité (FDS).",
    prerequisites: ["QHSSE-102 — Dangers, risques et principes de prévention."],
    learningObjectives: [
      { code: "Q104-O1", bloomLevel: 2, text: "Relier état physique (gaz, vapeur, aérosol, poussière) et voie d'exposition professionnelle." },
      { code: "Q104-O2", bloomLevel: 3, text: "Interpréter le pH, le point éclair et les incompatibilités de stockage." },
      { code: "Q104-O3", bloomLevel: 3, text: "Lire les 16 rubriques d'une Fiche de Données de Sécurité (FDS) et les pictogrammes SGH." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q104-1", label: "Interpréter les dangers chimiques fondamentaux et les pictogrammes SGH", nature: "knowledge" },
      { code: "COMP-Q104-2", label: "Extraire les mesures de prévention pertinentes d'une FDS", nature: "simulated_skill" },
    ],
    estimatedHours: 24,
    confidenceLevel: "A",
    referenceCodes: ["UN-GHS", "INRS-CHIM", "NIOSH-HOC"],
    resources: [
      {
        title: "Système général harmonisé (SGH / GHS) — UNECE",
        resourceType: "guide",
        issuer: "UNECE",
        url: "https://unece.org/about-ghs",
        description: "Référence internationale sur la classification et l'étiquetage des produits chimiques.",
        licenseNote: "Publication ONU consultable librement.",
      },
    ],
    chapters: [
      {
        code: "QHSSE-104-C01",
        title: "1. États de la matière, pH et propriétés dangereuses",
        summary: "Relier propriétés physico-chimiques (volatilité, pH, point éclair) et maîtrise des risques.",
        segments: [
          {
            code: "QHSSE-104-C01-S01",
            title: "pH, corrosivité et point éclair : les paramètres clés en atelier",
            objective: "Interpréter l'échelle de pH et la notion de point éclair pour évaluer un danger chimique.",
            bloomLevel: 2,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "L'échelle de pH (de 0 à 14 en solution aqueuse) mesure l'acidité ou la basicité d'un produit : pH < 7 acide, pH = 7 neutre, pH > 7 basique (alcalin). Les solutions très acides (pH ≤ 2, ex. acide sulfurique) ou très basiques (pH ≥ 11,5, ex. soude caustique) provoquent des brûlures chimiques graves par destruction des tissus.",
              },
              {
                type: "formula",
                expression: "Point éclair (Flash point) = température minimale à laquelle un liquide émet assez de vapeurs pour s'enflammer au contact d'une source d'ignition",
                explanation: "Plus le point éclair est bas (ex. essence < -20 °C, acétone ≈ -18 °C), plus le risque d'incendie/explosion à température ambiante est élevé.",
              },
              {
                type: "callout",
                kind: "warning",
                title: "Incompatibilités de stockage",
                text: "Ne jamais stocker ensemble des acides forts et des produits chlorés (eau de Javel) : leur mélange libère du dichlore gazeux toxique. De même, séparer strictement les produits inflammables des comburants.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Comparer deux solvants",
                prompt: "Le solvant A a un point éclair de -12 °C et le solvant B un point éclair de +65 °C. Dans un atelier à 32 °C, lequel présente un risque immédiat d'inflammation en présence d'une étincelle ?",
                guidance: "Le solvant A : sa température ambiante (32 °C) est très supérieure à son point éclair (-12 °C), il forme donc en permanence des vapeurs inflammables.",
              },
            ],
            synthesis: "Connaître le pH, la volatilité et le point éclair permet d'anticiper les brûlures, intoxications et incendies avant même d'ouvrir un bidon.",
          },
        ],
      },
      {
        code: "QHSSE-104-C02",
        title: "2. Classification SGH/CLP et étiquetage",
        summary: "Déchiffrer une étiquette réglementaire et les 9 pictogrammes internationaux.",
        segments: [
          {
            code: "QHSSE-104-C02-S01",
            title: "Lire une étiquette SGH : pictogrammes, mentions H et conseils P",
            objective: "Identifier les informations obligatoires d'une étiquette SGH et distinguer dangers physiques, pour la santé et pour l'environnement.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Le Système général harmonisé (SGH / GHS des Nations Unies, transposé en Europe par le règlement CLP) unifie l'étiquetage des produits chimiques dans le monde. Une étiquette comporte : identité du produit, pictogrammes losanges rouges, mention d'avertissement (« Danger » ou « Attention »), mentions de danger (codes H : H2xx physiques, H3xx santé, H4xx environnement) et conseils de prudence (codes P).",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Transvasement en atelier",
                prompt: "Un opérateur transvase un décapant corrosif dans une bouteille d'eau vide non étiquetée. Quels sont les deux risques majeurs créés ?",
                guidance: "1) Risque d'ingestion accidentelle mortelle par confusion avec de l'eau potable ; 2) Perte complète de l'information de danger (pictogrammes, mentions H/P) pour tout collègue ou secouriste.",
              },
            ],
            synthesis: "Tout récipient contenant un produit chimique — même transvasé — doit être adapté et clairement étiqueté selon le SGH.",
          },
        ],
      },
      {
        code: "QHSSE-104-C03",
        title: "3. Lecture opérationnelle d'une Fiche de Données de Sécurité (FDS)",
        summary: "Exploiter les 16 rubriques normalisées d'une FDS pour protéger les équipes.",
        segments: [
          {
            code: "QHSSE-104-C03-S01",
            title: "Les rubriques clés d'une FDS pour le préventeur",
            objective: "Localiser rapidement dans une FDS les premiers secours, les mesures incendie, les VLEP et les EPI adaptés.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "table",
                caption: "Rubriques prioritaires d'une FDS (format international 16 rubriques)",
                headers: ["Rubrique", "Contenu clé", "Usage terrain"],
                rows: [
                  ["2", "Identification des dangers", "Pictogrammes SGH, mentions H/P"],
                  ["4", "Premiers secours", "Conduite immédiate en cas de projection ou inhalation"],
                  ["5 & 6", "Lutte incendie & dispersion accidentelle", "Type d'extincteur, kit absorbant, confinement"],
                  ["7", "Manipulation et stockage", "Incompatibilités, ventilation, mise à la terre"],
                  ["8", "Contrôles de l'exposition / EPI", "VLEP, matière exacte des gants (nitrile, néoprène…), cartouche filtrante"],
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Choisir les bons gants",
                prompt: "Dans quelle rubrique de la FDS vérifiez-vous la matière exacte et le temps de perméation des gants chimiques à fournir aux opérateurs ?",
                guidance: "Dans la rubrique 8 (Contrôles de l'exposition / protection individuelle).",
              },
            ],
            synthesis: "La FDS à jour et dans la langue des travailleurs est l'outil de base pour définir le stockage, la ventilation, les EPI et les secours.",
          },
        ],
      },
    ],
  },
  {
    semesterCode: "N1-S1",
    ueCode: "N1-S1-UE02",
    code: "QHSSE-105",
    title: "Physique appliquée au QHSSE",
    summary:
      "Maîtriser les grandeurs physiques qui gouvernent les risques industriels : énergie mécanique, électricité de base, acoustique (décibels), thermique et pression des fluides.",
    prerequisites: ["Notions de physique de niveau secondaire."],
    learningObjectives: [
      { code: "Q105-O1", bloomLevel: 3, text: "Relier énergie cinétique/potentielle, vitesse et hauteur à la gravité des accidents mécaniques." },
      { code: "Q105-O2", bloomLevel: 2, text: "Expliquer le rôle de l'intensité du courant, de la tension et de la résistance dans le risque électrique." },
      { code: "Q105-O3", bloomLevel: 3, text: "Interpréter une échelle logarithmique de bruit en dB(A) (règle des +3 dB)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q105-1", label: "Analyser les grandeurs physiques à l'origine des risques mécaniques, électriques et acoustiques", nature: "knowledge" },
    ],
    estimatedHours: 24,
    confidenceLevel: "A",
    referenceCodes: ["BIPM-SI", "INRS-BRUIT", "INRS-PGP"],
    resources: [
      {
        title: "Bruit au travail — INRS",
        resourceType: "guide",
        issuer: "INRS",
        url: "https://www.inrs.fr/risques/bruit/ce-qu-il-faut-retenir.html",
        description: "Bases physiques du bruit, échelle dB(A) et seuils d'action.",
        licenseNote: "Droits réservés INRS — consultation en ligne.",
      },
    ],
    chapters: [
      {
        code: "QHSSE-105-C01",
        title: "1. Énergie mécanique, chutes et chocs",
        summary: "Comprendre pourquoi la vitesse et la hauteur multiplient la gravité des chocs.",
        segments: [
          {
            code: "QHSSE-105-C01-S01",
            title: "Énergie potentielle et énergie cinétique en sécurité",
            objective: "Calculer une énergie potentielle ou cinétique simple et en déduire l'impact sur la prévention.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "formula",
                expression: "Ep = m × g × h   |   Ec = 1/2 × m × v²",
                explanation: "m en kg, g ≈ 9,81 m/s², h en m, v en m/s, énergie en joules (J). Doubler la vitesse multiplie l'énergie de choc par 4.",
              },
              {
                type: "callout",
                kind: "field_example",
                title: "Application — Chute d'objet sur chantier",
                text: "Une clé métallique de 1 kg lâchée d'un échafaudage à 10 m acquiert environ 98 J à l'impact, suffisant pour infliger un traumatisme crânien grave. D'où l'obligation de plinthes, filets et zones balisées en plus du casque.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Effet de la vitesse",
                prompt: "Un chariot élévateur roule à 12 km/h au lieu de 6 km/h dans une allée d'entrepôt. Par combien son énergie cinétique est-elle multipliée ?",
                guidance: "La vitesse double (×2), donc l'énergie cinétique (proportionnelle à v²) est multipliée par 4.",
              },
            ],
            synthesis: "Réduire les vitesses de circulation et empêcher les chutes d'objets à la source agit directement sur l'énergie destructrice.",
          },
        ],
      },
      {
        code: "QHSSE-105-C02",
        title: "2. Électricité de base et risque électrique",
        summary: "Loi d'Ohm, effets du courant sur le corps humain et principes de protection.",
        segments: [
          {
            code: "QHSSE-105-C02-S01",
            title: "Tension, intensité, résistance corporelle et disjoncteur différentiel",
            objective: "Expliquer pourquoi un sol humide aggrave fortement le risque d'électrocution.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "formula",
                expression: "I = U / R  (Loi d'Ohm)",
                explanation: "I (ampères) : intensité traversant le corps ; U (volts) : tension de contact ; R (ohms) : résistance du corps humain (qui chute fortement si la peau est mouillée).",
              },
              {
                type: "paragraph",
                text: "C'est principalement l'intensité du courant traversant le corps et la durée de passage qui déterminent la gravité (tétanisation musculaire, fibrillation ventriculaire, brûlures). Un dispositif différentiel haute sensibilité (30 mA) coupe le circuit en quelques millisecondes en cas de fuite à la terre.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Milieu humide",
                prompt: "À tension égale (230 V), pourquoi le danger d'électrocution est-il nettement plus élevé pour un opérateur travaillant pieds mouillés ?",
                guidance: "L'humidité réduit fortement la résistance électrique R de la peau et du contact au sol ; d'après I = U / R, l'intensité I traversant le corps augmente donc dangereusement.",
              },
            ],
            synthesis: "La consignation électrique, la mise à la terre, les différentiels 30 mA et l'habilitation du personnel constituent les barrières fondamentales.",
          },
        ],
      },
      {
        code: "QHSSE-105-C03",
        title: "3. Acoustique industrielle et échelle des décibels",
        summary: "Additionner correctement des niveaux sonores en dB(A).",
        segments: [
          {
            code: "QHSSE-105-C03-S01",
            title: "Comprendre l'échelle logarithmique du bruit : la règle des +3 dB",
            objective: "Appliquer la règle d'addition des décibels pour deux sources identiques.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Le décibel pondéré A — noté dB(A) — suit une échelle logarithmique, et non linéaire. Par conséquent, deux machines identiques émettant chacune 85 dB(A) ne produisent pas 170 dB(A), mais 88 dB(A) : doubler l'énergie sonore ajoute exactement +3 dB.",
              },
              {
                type: "callout",
                kind: "key_takeaway",
                title: "Repère pratique",
                text: "À partir de 80 dB(A) sur 8 h, une action de prévention (information, mise à disposition de protecteurs) est recommandée ; à 85 dB(A), le port de protecteurs et un plan de réduction du bruit deviennent impératifs dans la plupart des réglementations.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Deux compresseurs",
                prompt: "Un compresseur génère 82 dB(A) au poste de travail. On installe un second compresseur identique juste à côté. Quel est le niveau sonore résultant ?",
                guidance: "82 + 3 = 85 dB(A).",
              },
            ],
            synthesis: "La règle des +3 dB rappelle qu'une réduction de seulement 3 dB divise déjà par deux l'énergie sonore reçue par l'oreille.",
          },
        ],
      },
    ],
  },
  {
    semesterCode: "N1-S1",
    ueCode: "N1-S1-UE02",
    code: "QHSSE-106",
    title: "Mathématiques appliquées au QHSSE",
    summary:
      "Maîtriser les outils mathématiques indispensables en prévention : Système international d'unités (SI), ordres de grandeur, pourcentages, dilutions et lecture de courbes.",
    prerequisites: ["Calcul numérique de base."],
    learningObjectives: [
      { code: "Q106-O1", bloomLevel: 3, text: "Convertir sans erreur les unités SI courantes (mg/m³, ppm, kPa/bar, L/m³)." },
      { code: "Q106-O2", bloomLevel: 3, text: "Calculer des taux de variation, pourcentages d'exposition et moyennes pondérées sur 8 h." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q106-1", label: "Effectuer des conversions d'unités SI et des calculs d'exposition élémentaires", nature: "knowledge" },
    ],
    estimatedHours: 20,
    confidenceLevel: "A",
    referenceCodes: ["BIPM-SI", "INRS-CHIM"],
    resources: [
      {
        title: "Brochure SI — BIPM",
        resourceType: "guide",
        issuer: "BIPM",
        url: "https://www.bipm.org/fr/publications/si-brochure",
        description: "Référence officielle mondiale des unités du Système international.",
        licenseNote: "Document public BIPM.",
      },
    ],
    chapters: [
      {
        code: "QHSSE-106-C01",
        title: "1. Système international d'unités (SI) et conversions",
        summary: "Éviter les erreurs de facteurs 1000 en métrologie QHSSE.",
        segments: [
          {
            code: "QHSSE-106-C01-S01",
            title: "Préfixes SI, volumes et concentrations",
            objective: "Convertir m³ ↔ L, mg ↔ µg et exprimer une concentration atmosphérique.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "table",
                caption: "Conversions essentielles en hygiène industrielle et environnement",
                headers: ["Grandeur", "Équivalence exacte", "Exemple QHSSE"],
                rows: [
                  ["Volume", "1 m³ = 1 000 L", "Débit d'une hotte d'aspiration"],
                  ["Masse", "1 g = 1 000 mg = 1 000 000 µg", "Poussières alvéolaires (mg/m³)"],
                  ["Pression", "1 bar = 100 000 Pa = 100 kPa", "Réseau d'air comprimé (6 bar = 600 kPa)"],
                  ["Proportion", "1 % = 10 000 ppm", "LIE méthane 5 % = 50 000 ppm"],
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Conversion de concentration",
                prompt: "Un prélèvement d'air mesure 0,05 mg/m³ de poussières de silice. Exprimez cette valeur en µg/m³.",
                guidance: "0,05 × 1 000 = 50 µg/m³.",
              },
            ],
            synthesis: "Vérifier systématiquement l'homogénéité des unités évite les erreurs d'interprétation critiques vis-à-vis des valeurs limites.",
          },
        ],
      },
      {
        code: "QHSSE-106-C02",
        title: "2. Moyennes pondérées dans le temps (TWA 8 h)",
        summary: "Calculer une exposition moyenne sur une journée de travail de 8 heures.",
        segments: [
          {
            code: "QHSSE-106-C02-S01",
            title: "Calcul d'une exposition moyenne pondérée sur 8 heures",
            objective: "Appliquer la formule de la moyenne pondérée pour comparer une exposition à une VLEP-8h.",
            bloomLevel: 3,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "formula",
                expression: "C_8h = (C1×t1 + C2×t2 + ... + Cn×tn) / 8",
                explanation: "Ci : concentration mesurée pendant la durée ti (en heures). Permet de ramener des tâches discontinues sur une référence de 8 h.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Exposition discontinue",
                prompt: "Un opérateur est exposé à 10 mg/m³ pendant 2 heures, puis à 0 mg/m³ pendant les 6 autres heures de son poste. Quelle est son exposition moyenne sur 8 h ?",
                guidance: "C_8h = (10 × 2 + 0 × 6) / 8 = 20 / 8 = 2,5 mg/m³.",
              },
            ],
            synthesis: "La moyenne pondérée sur 8 h est l'un des calculs les plus utilisés en hygiène industrielle ; elle ne dispense jamais de surveiller aussi les pics court terme (VLCT).",
          },
        ],
      },
    ],
  },
  // =========================================================================
  // UE03 — Méthodologie et communication
  // =========================================================================
  {
    semesterCode: "N1-S1",
    ueCode: "N1-S1-UE03",
    code: "QHSSE-107",
    title: "Méthodologie du travail universitaire et veille documentaire",
    summary:
      "Acquérir une méthode rigoureuse d'autoformation, de recherche de sources primaires fiables, de citation documentaire et de synthèse critique.",
    prerequisites: ["Aucun prérequis."],
    learningObjectives: [
      { code: "Q107-O1", bloomLevel: 2, text: "Hiérarchiser une source primaire réglementaire/institutionnelle face à une source secondaire." },
      { code: "Q107-O2", bloomLevel: 3, text: "Rédiger une référence bibliographique complète et vérifiable." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q107-1", label: "Évaluer la fiabilité d'une source documentaire QHSSE et la citer rigoureusement", nature: "knowledge" },
    ],
    estimatedHours: 14,
    confidenceLevel: "A",
    referenceCodes: ["ILO-OSH-2001", "EU-OSHA-RA"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-107-C01",
        title: "1. Hiérarchie des sources et esprit critique",
        summary: "Distinguer texte officiel, publication scientifique, guide technique et blog non vérifié.",
        segments: [
          {
            code: "QHSSE-107-C01-S01",
            title: "Vérifier une source en QHSSE avant de la citer",
            objective: "Classer une source selon son niveau de fiabilité (A à D) et repérer les textes périmés.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "En QHSSE, une information erronée ou périmée peut avoir des conséquences graves sur la santé des travailleurs ou la conformité légale. On vérifie toujours quatre éléments : l'organisme émetteur (OIT, OMS, INRS, NIOSH, Journal officiel…), la date/version en vigueur, le périmètre géographique applicable et l'existence de sources primaires.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Choisir la meilleure source",
                prompt: "Vous devez vérifier une valeur limite d'exposition professionnelle. Préférez-vous un forum généraliste daté de 2016 ou le texte réglementaire officiel / base INRS mise à jour ?",
                guidance: "Le texte réglementaire national en vigueur complété par une base institutionnelle à jour (INRS, NIOSH, EU-OSHA) : jamais un forum ancien non vérifié.",
              },
            ],
            synthesis: "La crédibilité d'un professionnel QHSSE repose sur des faits vérifiés et des sources traçables.",
          },
        ],
      },
    ],
  },
  {
    semesterCode: "N1-S1",
    ueCode: "N1-S1-UE03",
    code: "QHSSE-108",
    title: "Communication professionnelle en QHSSE",
    summary:
      "Structurer une causerie sécurité (quart d'heure sécurité), rédiger un compte rendu factuel et communiquer efficacement avec les opérateurs comme avec la direction.",
    prerequisites: ["QHSSE-101."],
    learningObjectives: [
      { code: "Q108-O1", bloomLevel: 3, text: "Concevoir une causerie sécurité courte, participative et centrée sur un risque concret." },
      { code: "Q108-O2", bloomLevel: 3, text: "Rédiger un constat factuel exempt de jugement personnel." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q108-1", label: "Structurer une communication QHSSE factuelle et participative", nature: "simulated_skill" },
    ],
    estimatedHours: 14,
    confidenceLevel: "B",
    referenceCodes: ["ILO-OSH-2001", "INRS-PGP"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-108-C01",
        title: "1. Animer un quart d'heure sécurité efficace",
        summary: "Passer du monologue descendant au dialogue terrain.",
        segments: [
          {
            code: "QHSSE-108-C01-S01",
            title: "Structure en 4 temps d'une causerie sécurité",
            objective: "Préparer une causerie de 10–15 minutes autour d'un thème unique lié au travail réel.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "B",
            contentBlocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  "Accroche concrète (2 min) : partir d'une tâche du jour ou d'un presqu'accident récent.",
                  "Échange ouvert (5 min) : demander aux opérateurs quelles difficultés réelles ils rencontrent.",
                  "Rappel d'un message clé unique (4 min) : 1 à 3 règles pratiques vérifiables.",
                  "Engagement et suivi (3 min) : noter les actions matérielles à corriger et rendre compte la semaine suivante.",
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Éviter l'effet « sermon »",
                prompt: "Pourquoi une causerie de 45 minutes lisant 12 pages de règlement intérieur est-elle inefficace ?",
                guidance: "Elle est trop longue, trop abstraite et sans interaction ; les opérateurs retiennent mieux un message unique relié à leur activité concrète du jour.",
              },
            ],
            synthesis: "Une communication QHSSE efficace écoute d'abord le terrain, reste brève et débouche sur des actions visibles.",
          },
        ],
      },
    ],
  },
];
