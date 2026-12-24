import type { ModuleSeed } from "../v02/types.ts";
import type { QuestionSeed } from "../../features/assessment/schemas.ts";

export interface MasterPlacedModule extends ModuleSeed {
  levelCode: "N4" | "N5";
  semesterCode: string;
  ueCode: string;
}

export const MASTER_MODULES: MasterPlacedModule[] = [
  // =========================================================================
  // NIVEAU 4 — Manager QHSSE (M1 interne)
  // =========================================================================
  {
    levelCode: "N4",
    semesterCode: "N4-S1",
    ueCode: "N4-S1-UE01",
    code: "QHSSE-401",
    title: "Management stratégique QHSSE, leadership et culture de sécurité",
    summary:
      "Aligner la politique QHSSE sur la stratégie de direction générale, mesurer la maturité de la culture de sécurité (échelle de Hudson/Parker) et piloter la conduite du changement.",
    prerequisites: ["Validation du Niveau 3 (Chargé QHSSE)."],
    learningObjectives: [
      { code: "Q401-O1", bloomLevel: 4, text: "Diagnostiquer le niveau de maturité de la culture de sécurité d'une organisation." },
      { code: "Q401-O2", bloomLevel: 5, text: "Construire une feuille de route QHSSE pluriannuelle alignée sur les enjeux stratégiques et budgétaires." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q401-1", label: "Piloter une stratégie QHSSE et accompagner la maturité culturelle d'une organisation", nature: "simulated_skill" },
    ],
    estimatedHours: 45,
    confidenceLevel: "A",
    referenceCodes: ["ILO-C187", "ISO-45001-2018", "ILO-OSH-2001"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-401-C01",
        title: "1. Maturité de la culture de sécurité et leadership visible",
        summary: "De la culture pathologique/réactive à la culture proactive et générative.",
        segments: [
          {
            code: "QHSSE-401-C01-S01",
            title: "Échelle de maturité et rôle décisif de la direction générale",
            objective: "Positionner une entreprise sur les 5 niveaux de maturité culturelle et définir les leviers d'évolution.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "table",
                caption: "Les 5 stades classiques de maturité de la culture de sécurité (modèle Hudson/Parker)",
                headers: ["Stade", "Attitude dominante", "Levier de progression"],
                rows: [
                  ["1. Pathologique", "« Qui s'en soucie tant qu'on ne se fait pas prendre ? »", "Conformité réglementaire minimale et responsabilité de direction"],
                  ["2. Réactif", "« La sécurité est importante : on agit après chaque accident. »", "Mise en place d'un système structuré (évaluation des risques, procédures)"],
                  ["3. Calculateur", "« Nous avons des systèmes, indicateurs et audits pour tout gérer. »", "Passer du papier au terrain, associer les opérateurs"],
                  ["4. Proactif", "« Nous cherchons à anticiper les problèmes avant qu'ils n'arrivent. »", "Analyse des signaux faibles, culture juste, leadership de proximité"],
                  ["5. Génératif", "« La maîtrise des risques fait partie intégrante de notre façon de travailler. »", "Apprentissage permanent, vigilance chronique même en l'absence d'accident"],
                ],
              },
              {
                type: "exercise",
                title: "Exercice de direction — Diagnostic culturel",
                prompt: "Une entreprise dispose de 150 procédures QHSSE impeccables, mais les équipes les contournent dès qu'une commande urgente arrive. À quel stade de maturité se situe-t-elle ?",
                guidance: "Stade 3 (Calculateur / bureaucratique) voire 2 (Réactif) : le système existe sur le papier, mais l'arbitrage réel privilégie encore l'urgence de production sur la maîtrise des risques.",
              },
            ],
            synthesis: "Le leadership QHSSE se démontre par les décisions prises sous contrainte de coût ou de délai, pas par les slogans.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N4",
    semesterCode: "N4-S1",
    ueCode: "N4-S1-UE01",
    code: "QHSSE-402",
    title: "Management global des risques (ISO 31000) et audits complexes (ISO 19011)",
    summary:
      "Déployer le cadre ISO 31000 à l'échelle de l'entreprise, gérer un programme d'audits multisites et conduire des audits de systèmes de management intégrés.",
    prerequisites: ["QHSSE-301, QHSSE-304."],
    learningObjectives: [
      { code: "Q402-O1", bloomLevel: 4, text: "Articuler les étapes du processus de management du risque selon les principes ISO 31000." },
      { code: "Q402-O2", bloomLevel: 4, text: "Planifier un programme d'audit fondé sur les risques (approche ISO 19011)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q402-1", label: "Concevoir un dispositif de management global des risques et un programme d'audits multisites", nature: "simulated_skill" },
    ],
    estimatedHours: 45,
    confidenceLevel: "A",
    referenceCodes: ["ISO-9001-2015", "ISO-14001-2015", "ISO-45001-2018"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-402-C01",
        title: "1. Processus ISO 31000 et pilotage par les risques",
        summary: "Intégrer l'incertitude dans toutes les décisions organisationnelles.",
        segments: [
          {
            code: "QHSSE-402-C01-S01",
            title: "De l'appréciation du risque au traitement et à la surveillance",
            objective: "Structurer un programme d'audit priorisé selon la criticité des processus.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Les principes d'ISO 31000 considèrent le management du risque comme un levier de création et de préservation de valeur : établissement du contexte, appréciation du risque (identification, analyse, évaluation), traitement du risque (éviter, réduire, partager, accepter de manière informée), suivi, revue et communication continue. Appliquée à l'audit (ISO 19011), cette approche conduit à auditer plus fréquemment les sites à hauts risques, récents ou en forte croissance.",
              },
              {
                type: "exercise",
                title: "Exercice — Priorisation d'un programme d'audit",
                prompt: "Entre un siège administratif sans incident depuis 5 ans et une nouvelle unité chimique en phase de démarrage avec sous-traitants, comment répartissez-vous votre fréquence d'audit interne ?",
                guidance: "Approche fondée sur les risques : auditer en priorité et plus fréquemment l'unité chimique en démarrage (risques majeurs + changement organisationnel + coactivité).",
              },
            ],
            synthesis: "Un manager QHSSE alloue les ressources d'audit et de contrôle là où les risques critiques et les changements sont les plus élevés.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N4",
    semesterCode: "N4-S2",
    ueCode: "N4-S2-UE02",
    code: "QHSSE-403",
    title: "Gestion des sous-traitants, risques psychosociaux (RPS) et performance",
    summary:
      "Maîtriser la chaîne de sous-traitance de la préqualification à l'évaluation finale et structurer la prévention primaire des risques psychosociaux (RPS).",
    prerequisites: ["QHSSE-305."],
    learningObjectives: [
      { code: "Q403-O1", bloomLevel: 4, text: "Mettre en place un processus complet de préqualification, suivi et évaluation QHSSE des sous-traitants." },
      { code: "Q403-O2", bloomLevel: 4, text: "Identifier les facteurs organisationnels des RPS (modèles Karasek / Siegrist / Gollac)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q403-1", label: "Piloter la maîtrise QHSSE des sous-traitants et la prévention primaire des RPS", nature: "simulated_skill" },
    ],
    estimatedHours: 40,
    confidenceLevel: "A",
    referenceCodes: ["ILO-C155", "WHO-OSH", "INRS-PGP"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-403-C01",
        title: "1. Préqualification des sous-traitants et prévention des RPS",
        summary: "Intégrer les exigences QHSSE dès l'appel d'offres et agir sur l'organisation du travail.",
        segments: [
          {
            code: "QHSSE-403-C01-S01",
            title: "Maîtrise de la sous-traitance et facteurs de RPS",
            objective: "Définir des critères QHSSE d'achat et distinguer prévention primaire et secondaire des RPS.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "La maîtrise des sous-traitants commence avant la signature du contrat : critères QHSSE pondérés dans l'appel d'offres (habilitations, historique sécurité, matériel conforme), inspection commune préalable, contrôles en cours de chantier et bilan de fin de mission. Sur le volet santé mentale, la prévention primaire des RPS agit sur l'organisation (charge de travail réaliste, autonomie, soutien managérial, reconnaissance, clarté des rôles) plutôt que sur la seule gestion individuelle du stress.",
              },
              {
                type: "exercise",
                title: "Exercice — Appel d'offres moins-disant",
                prompt: "Un sous-traitant propose un prix 30 % inférieur mais n'a ni habilitations électriques ni procédure de consignation. Pourquoi le retenir expose-t-il le donneur d'ordre ?",
                guidance: "Risque élevé d'accident grave sur le site, responsabilité civile/pénale du donneur d'ordre en cas de défaut de vigilance, arrêt de chantier et surcoûts bien supérieurs à l'économie apparente.",
              },
            ],
            synthesis: "La sécurité ne se sous-traite pas : le donneur d'ordre fixe des standards clairs dès les achats et veille à des conditions de travail soutenables.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N4",
    semesterCode: "N4-S2",
    ueCode: "N4-S2-UE02",
    code: "QHSSE-404",
    title: "Gestion de crise, continuité d'activité et RSE",
    summary:
      "Organiser une cellule de crise, piloter la communication d'urgence, structurer un Plan de Continuité d'Activité (PCA) et relier QHSSE et Responsabilité Sociétale (RSE).",
    prerequisites: ["QHSSE-305."],
    learningObjectives: [
      { code: "Q404-O1", bloomLevel: 4, text: "Structurer une cellule de crise (décision, opérations, logistique, communication, main courante)." },
      { code: "Q404-O2", bloomLevel: 4, text: "Définir les indicateurs clés d'un PCA (DMIA / RTO et PDMA / RPO)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q404-1", label: "Organiser la gestion de crise et la continuité d'activité d'une organisation", nature: "simulated_skill" },
    ],
    estimatedHours: 40,
    confidenceLevel: "A",
    referenceCodes: ["ILO-OSH-2001", "ISO-14001-2015"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-404-C01",
        title: "1. Cellule de crise, main courante et continuité d'activité",
        summary: "Décider dans l'incertitude grâce à une organisation préparée et entraînée.",
        segments: [
          {
            code: "QHSSE-404-C01-S01",
            title: "Rôles en cellule de crise et communication transparente",
            objective: "Décrire le rôle de la main courante et les règles de communication de crise.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Une crise dépasse les capacités de gestion d'urgence courantes. Une cellule de crise efficace sépare strictement la conduite opérationnelle terrain de la décision stratégique, tient une main courante horodatée de tous les faits et décisions, communique de façon factuelle et empathique (sans spéculer sur les causes avant enquête) et s'entraîne au moins une fois par an par des exercices simulés suivis d'un retour d'expérience (RETEX).",
              },
              {
                type: "exercise",
                title: "Exercice — Premières 15 minutes d'une crise",
                prompt: "Un incendie se déclare dans un dépôt chimique avec panache de fumée vers un quartier voisin. Citez les trois premières priorités absolues de la cellule de crise.",
                guidance: "1) Sauvegarde des personnes (évacuation, comptage au point de rassemblement, alerte des secours publics) ; 2) Alerte des autorités locales / riverains ; 3) Ouverture de la main courante et confinement des eaux d'extinction si possible sans exposer le personnel.",
              },
            ],
            synthesis: "On n'improvise pas une gestion de crise : les rôles, contacts, annuaires et exercices préparés à froid font toute la différence.",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // NIVEAU 5 — Expertise QHSSE avancée (M2 interne)
  // =========================================================================
  {
    levelCode: "N5",
    semesterCode: "N5-S1",
    ueCode: "N5-S1-UE01",
    code: "QHSSE-501",
    title: "Sécurité des procédés : HAZID, HAZOP et Bow-Tie (Nœud Papillon)",
    summary:
      "Maîtriser les méthodologies d'analyse des risques industriels majeurs : identification précoce HAZID, étude de dérives par mots-guides HAZOP et représentation visuelle des barrières Bow-Tie.",
    prerequisites: ["Niveau 4 et QHSSE-302."],
    learningObjectives: [
      { code: "Q501-O1", bloomLevel: 4, text: "Combiner paramètre de procédé et mot-guide HAZOP (PLUS, MOINS, AUCUN, INVERSE, AUTRE QUE) pour identifier des dérives." },
      { code: "Q501-O2", bloomLevel: 5, text: "Construire un diagramme Bow-Tie distinguant barrières de prévention (gauche) et barrières de protection/atténuation (droite)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q501-1", label: "Conduire une analyse HAZOP et structurer un diagramme Bow-Tie sur procédé industriel", nature: "simulated_skill" },
      { code: "COMP-Q501-2", label: "Animer une revue HAZOP pluridisciplinaire sur installation industrielle réelle", nature: "field_required" },
    ],
    estimatedHours: 50,
    confidenceLevel: "A",
    referenceCodes: ["EU-OSHA-RA", "NIOSH-HOC"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-501-C01",
        title: "1. Méthode HAZOP et diagramme Bow-Tie",
        summary: "Explorer systématiquement les dérives de procédé et vérifier l'indépendance des barrières.",
        segments: [
          {
            code: "QHSSE-501-C01-S01",
            title: "Mots-guides HAZOP et architecture du Nœud Papillon (Bow-Tie)",
            objective: "Construire une ligne HAZOP et distinguer barrières préventives et barrières d'atténuation.",
            bloomLevel: 5,
            estimatedMinutes: 25,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "L'étude HAZOP (Hazard and Operability Study) examine un procédé nœud par nœud (à partir du P&ID) en combinant un mot-guide (AUCUN, PLUS, MOINS, INVERSE, PARTIE DE, AUTRE QUE) avec un paramètre (débit, pression, température, niveau, composition) pour rechercher systématiquement les causes, conséquences et barrières. Le diagramme Bow-Tie place l'événement redouté central (ex. perte de confinement) au milieu : à gauche les menaces et barrières de prévention, à droite les barrières de protection/mitigation et les conséquences majeures.",
              },
              {
                type: "exercise",
                title: "Exercice — Dérive HAZOP sur réacteur exothermique",
                prompt: "Sur le circuit d'eau de refroidissement d'un réacteur chimique exothermique, appliquez le mot-guide « AUCUN » au paramètre « Débit ». Quelle conséquence majeure redoute-t-on ?",
                guidance: "Aucun débit de refroidissement (ex. panne de pompe ou vanne fermée) → emballement thermique, montée brutale de pression et rupture du réacteur / explosion.",
              },
            ],
            synthesis: "HAZOP et Bow-Tie rendent visibles les scénarios majeurs et permettent de vérifier que chaque menace dispose de barrières indépendantes.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N5",
    semesterCode: "N5-S1",
    ueCode: "N5-S1-UE01",
    code: "QHSSE-502",
    title: "LOPA (Layer of Protection Analysis), SIL et risques industriels majeurs",
    summary:
      "Quantifier de façon semi-quantitative la réduction de risque par couches de protection indépendantes (IPL), calculer la fréquence résiduelle et déterminer le niveau d'intégrité de sécurité (SIL).",
    prerequisites: ["QHSSE-501."],
    learningObjectives: [
      { code: "Q502-O1", bloomLevel: 4, text: "Vérifier les critères d'une couche de protection indépendante (IPL : spécificité, indépendance, fiabilité, auditabilité)." },
      { code: "Q502-O2", bloomLevel: 4, text: "Calculer une fréquence d'événement atténuée à partir de la fréquence initiatrice et des PFD des IPL." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q502-1", label: "Réaliser un calcul LOPA de base et évaluer l'indépendance des couches de protection", nature: "knowledge" },
    ],
    estimatedHours: 45,
    confidenceLevel: "A",
    referenceCodes: ["EU-OSHA-RA"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-502-C01",
        title: "1. Calcul LOPA et indépendance des barrières (IPL)",
        summary: "Multiplier les probabilités de défaillance à la demande (PFD) de couches réellement indépendantes.",
        segments: [
          {
            code: "QHSSE-502-C01-S01",
            title: "Formule LOPA et piège des modes communs de défaillance",
            objective: "Calculer f_résiduelle = f_initiatrice × Π(PFD_i) et repérer deux barrières non indépendantes.",
            bloomLevel: 4,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "formula",
                expression: "f_résiduelle = f_initiatrice × PFD_1 × PFD_2 × ... × PFD_n",
                explanation: "f_initiatrice (an⁻¹) : fréquence de la cause initiatrice ; PFD_i : Probabilité de Défaillance à la Demande de chaque IPL indépendante (ex. soupape mécanique PFD = 0,01).",
              },
              {
                type: "callout",
                kind: "warning",
                title: "Piège du mode commun",
                text: "Une alarme opérateur et un arrêt automatique reliés au MÊME capteur de pression ne sont PAS indépendants : si le capteur est bouché, les deux barrières échouent simultanément.",
              },
              {
                type: "exercise",
                title: "Exercice — Calcul LOPA",
                prompt: "Une cause initiatrice a une fréquence f = 0,1/an. Deux IPL indépendantes ont des PFD de 0,1 et 0,01. Quelle est la fréquence résiduelle annuelle ?",
                guidance: "f_résiduelle = 0,1 × 0,1 × 0,01 = 0,0001 / an (soit 10⁻⁴ / an).",
              },
            ],
            synthesis: "La méthode LOPA vérifie objectivement si les couches de protection suffisent face au critère de risque tolérable du site.",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N5",
    semesterCode: "N5-S2",
    ueCode: "N5-S2-UE02",
    code: "QHSSE-503",
    title: "Atmosphères explosives (ATEX) et toxicologie avancée",
    summary:
      "Maîtriser l'hexagone de l'explosion, le zonage ATEX (zones gaz 0/1/2 et poussières 20/21/22), la prévention des sources d'ignition et les repères toxicologiques aigus.",
    prerequisites: ["QHSSE-104, QHSSE-202, QHSSE-206."],
    learningObjectives: [
      { code: "Q503-O1", bloomLevel: 3, text: "Distinguer les zones ATEX gaz (0, 1, 2) et poussières combustibles (20, 21, 22)." },
      { code: "Q503-O2", bloomLevel: 4, text: "Appliquer la hiérarchie ATEX : éviter la formation d'ATEX, supprimer les sources d'ignition, atténuer les effets." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q503-1", label: "Classifier les zones ATEX et prescrire les barrières anti-explosion adaptées", nature: "knowledge" },
    ],
    estimatedHours: 45,
    confidenceLevel: "A",
    referenceCodes: ["INRS-CHIM", "EU-OSHA-RA"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-503-C01",
        title: "1. Zonage ATEX (0/1/2 et 20/21/22) et prévention des explosions",
        summary: "Comprendre les conditions d'explosion et le marquage des équipements.",
        segments: [
          {
            code: "QHSSE-503-C01-S01",
            title: "Zones ATEX gaz/vapeurs et poussières combustibles",
            objective: "Associer chaque fréquence de présence d'atmosphère explosive à son numéro de zone ATEX.",
            bloomLevel: 3,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "table",
                caption: "Classification internationale des zones ATEX",
                headers: ["Fréquence de présence d'ATEX", "Gaz / Vapeurs / Brouillards", "Poussières combustibles"],
                rows: [
                  ["En permanence ou pendant de longues périodes", "Zone 0", "Zone 20"],
                  ["Occasionnellement en fonctionnement normal", "Zone 1", "Zone 21"],
                  ["Rarement et pour une courte durée (dysfonctionnement)", "Zone 2", "Zone 22"],
                ],
              },
              {
                type: "exercise",
                title: "Exercice — Silo de farine ou de grains",
                prompt: "L'intérieur d'un silo de stockage de farine présentant en permanence un nuage de poussière combustible relève-t-il de la zone 0 ou de la zone 20 ?",
                guidance: "De la Zone 20 (présence permanente ou prolongée d'une atmosphère explosive sous forme de nuage de poussières combustibles).",
              },
            ],
            synthesis: "La maîtrise ATEX repose sur trois lignes de défense : empêcher la formation d'ATEX (ventilation, inertage, dépoussiérage), supprimer les sources d'inflammation (matériel certifié ATEX, mise à la terre) et limiter les effets (évents d'explosion).",
          },
        ],
      },
    ],
  },
  {
    levelCode: "N5",
    semesterCode: "N5-S2",
    ueCode: "N5-S2-UE02",
    code: "QHSSE-504",
    title: "Études d'impact environnemental, méthodologie de recherche et rapports d'expertise",
    summary:
      "Structurer une Étude d'Impact Environnemental et Social (EIES), concevoir un protocole de recherche appliquée en QHSSE et rédiger un rapport d'expertise rigoureux distinguant faits, modèles et limites.",
    prerequisites: ["QHSSE-112, QHSSE-402."],
    learningObjectives: [
      { code: "Q504-O1", bloomLevel: 4, text: "Appliquer la séquence Éviter – Réduire – Compenser (ERC) dans une étude d'impact environnemental." },
      { code: "Q504-O2", bloomLevel: 5, text: "Structurer un protocole de recherche appliquée reproductible (problématique, méthode, données, limites)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q504-1", label: "Concevoir un protocole de recherche appliquée et rédiger un rapport d'expertise QHSSE", nature: "simulated_skill" },
    ],
    estimatedHours: 45,
    confidenceLevel: "A",
    referenceCodes: ["ISO-14001-2015", "WHO-ENV"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-504-C01",
        title: "1. Séquence ERC et rigueur du rapport d'expertise",
        summary: "Distinguer données mesurées, données simulées, hypothèses et recommandations.",
        segments: [
          {
            code: "QHSSE-504-C01-S01",
            title: "Séquence Éviter-Réduire-Compenser et structuration d'un rapport",
            objective: "Construire un projet de recherche appliquée dans /espace/recherche en respectant l'intégrité scientifique.",
            bloomLevel: 5,
            estimatedMinutes: 20,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Dans toute étude d'impact environnemental, la séquence ERC s'applique dans un ordre impératif : d'abord Éviter l'impact (choix de tracé, procédé propre), ensuite Réduire les impacts inévitables, et en dernier recours seulement Compenser les impacts résiduels. De même, un rapport d'expertise QHSSE indique toujours explicitement ses sources, ses incertitudes de mesure et la nature réelle ou simulée de ses données.",
              },
              {
                type: "exercise",
                title: "Mise en pratique — Projet de recherche appliquée",
                prompt: "Ouvrez l'espace /espace/recherche et initiez votre protocole de recherche appliquée (problématique, objectifs, méthodologie, données simulées clairement identifiées et conclusions).",
                guidance: "Assurez-vous de formuler une question de recherche mesurable, une méthodologie explicite et d'indiquer clairement les limites de l'étude.",
              },
            ],
            synthesis: "L'expertise QHSSE se reconnaît à la transparence de sa méthode, à la solidité de ses preuves et à l'honnêteté sur ses limites.",
          },
        ],
      },
    ],
  },
];

export const V30_QUESTIONS: QuestionSeed[] = [
  {
    code: "Q401-01",
    moduleCode: "QHSSE-401",
    segmentCode: "QHSSE-401-C01-S01",
    questionType: "single_choice",
    objectiveCode: "Q401-O1",
    competencyCode: "COMP-Q401-1",
    bloomLevel: 4,
    difficulty: 2,
    points: 1,
    sourceCode: "ILO-C187",
    prompt: "Dans le modèle de maturité de la culture de sécurité (Hudson/Parker), quel stade correspond à une organisation qui agit principalement après la survenue d'un accident ?",
    payload: {
      options: [
        { id: "a", label: "Stade Réactif" },
        { id: "b", label: "Stade Génératif" },
        { id: "c", label: "Stade Proactif" },
        { id: "d", label: "Stade Intégré" },
      ],
    },
    correctAnswer: "a",
    tolerance: 0,
    explanation: "Au stade Réactif, la sécurité est prise au sérieux uniquement en réaction à un accident déjà survenu.",
  },
  {
    code: "Q402-01",
    moduleCode: "QHSSE-402",
    segmentCode: "QHSSE-402-C01-S01",
    questionType: "single_choice",
    objectiveCode: "Q402-O2",
    competencyCode: "COMP-Q402-1",
    bloomLevel: 4,
    difficulty: 2,
    points: 1,
    sourceCode: "ISO-45001-2018",
    prompt: "Selon l'approche d'audit fondée sur les risques (ISO 19011), quel site doit être audité en priorité ?",
    payload: {
      options: [
        { id: "a", label: "Une nouvelle unité industrielle à hauts risques en phase de démarrage avec sous-traitants" },
        { id: "b", label: "Un bureau administratif sans changement depuis 5 ans" },
        { id: "c", label: "Uniquement les sites les plus proches du siège" },
        { id: "d", label: "Un tirage au sort sans tenir compte des risques" },
      ],
    },
    correctAnswer: "a",
    tolerance: 0,
    explanation: "L'audit fondé sur les risques concentre les ressources sur les activités critiques, récentes ou en forte mutation.",
  },
  {
    code: "Q403-01",
    moduleCode: "QHSSE-403",
    segmentCode: "QHSSE-403-C01-S01",
    questionType: "single_choice",
    objectiveCode: "Q403-O2",
    competencyCode: "COMP-Q403-1",
    bloomLevel: 4,
    difficulty: 2,
    points: 1,
    sourceCode: "WHO-OSH",
    prompt: "Quelle mesure relève véritablement de la prévention PRIMAIRE des risques psychosociaux (RPS) ?",
    payload: {
      options: [
        { id: "a", label: "Rééquilibrer une charge de travail excessive et clarifier les rôles organisationnels" },
        { id: "b", label: "Proposer uniquement une cellule d'écoute après un épuisement professionnel" },
        { id: "c", label: "Ignorer les remontées des équipes" },
        { id: "d", label: "Augmenter la pression sur les délais" },
      ],
    },
    correctAnswer: "a",
    tolerance: 0,
    explanation: "La prévention primaire agit en amont sur les déterminants organisationnels du travail.",
  },
  {
    code: "Q404-01",
    moduleCode: "QHSSE-404",
    segmentCode: "QHSSE-404-C01-S01",
    questionType: "true_false",
    objectiveCode: "Q404-O1",
    competencyCode: "COMP-Q404-1",
    bloomLevel: 3,
    difficulty: 1,
    points: 1,
    sourceCode: "ILO-OSH-2001",
    prompt: "Vrai ou faux : lors d'une crise industrielle, la cellule de crise doit tenir une main courante horodatée des faits et décisions et éviter toute spéculation sur les causes avant enquête.",
    payload: { options: [{ id: "true", label: "Vrai" }, { id: "false", label: "Faux" }] },
    correctAnswer: "true",
    tolerance: 0,
    explanation: "La main courante assure la traçabilité des décisions et la communication factuelle préserve la crédibilité.",
  },
  {
    code: "Q501-01",
    moduleCode: "QHSSE-501",
    segmentCode: "QHSSE-501-C01-S01",
    questionType: "single_choice",
    objectiveCode: "Q501-O2",
    competencyCode: "COMP-Q501-1",
    bloomLevel: 4,
    difficulty: 2,
    points: 1,
    sourceCode: "EU-OSHA-RA",
    prompt: "Dans un diagramme Bow-Tie (Nœud Papillon), où se situent les barrières de PRÉVENTION destinées à empêcher l'événement redouté central ?",
    payload: {
      options: [
        { id: "a", label: "À gauche, entre les menaces (causes) et l'événement redouté central" },
        { id: "b", label: "À droite, après les conséquences finales" },
        { id: "c", label: "Elles ne figurent pas sur un Bow-Tie" },
        { id: "d", label: "Uniquement dans les annexes financières" },
      ],
    },
    correctAnswer: "a",
    tolerance: 0,
    explanation: "À gauche figurent les barrières de prévention (avant l'événement central) ; à droite figurent les barrières de protection/mitigation.",
  },
  {
    code: "Q502-01",
    moduleCode: "QHSSE-502",
    segmentCode: "QHSSE-502-C01-S01",
    questionType: "numeric",
    objectiveCode: "Q502-O2",
    competencyCode: "COMP-Q502-1",
    bloomLevel: 4,
    difficulty: 3,
    points: 1,
    sourceCode: "EU-OSHA-RA",
    prompt: "En LOPA, une cause initiatrice a une fréquence de 0,1/an et deux IPL indépendantes ont des PFD de 0,1 et 0,01. Calculez la fréquence résiduelle annuelle (ex. 0.0001).",
    payload: { unit: "an⁻¹", placeholder: "Ex. 0.0001" },
    correctAnswer: 0.0001,
    tolerance: 0.00001,
    explanation: "f_résiduelle = 0,1 × 0,1 × 0,01 = 0,0001 / an.",
  },
  {
    code: "Q503-01",
    moduleCode: "QHSSE-503",
    segmentCode: "QHSSE-503-C01-S01",
    questionType: "single_choice",
    objectiveCode: "Q503-O1",
    competencyCode: "COMP-Q503-1",
    bloomLevel: 3,
    difficulty: 2,
    points: 1,
    sourceCode: "INRS-CHIM",
    prompt: "Quel numéro de zone ATEX désigne un emplacement où une atmosphère explosive sous forme de nuage de POUSSIÈRES combustibles est présente en permanence ou pendant de longues périodes ?",
    payload: {
      options: [
        { id: "a", label: "Zone 0" },
        { id: "b", label: "Zone 2" },
        { id: "c", label: "Zone 20" },
        { id: "d", label: "Zone 22" },
      ],
    },
    correctAnswer: "c",
    tolerance: 0,
    explanation: "Zones 0/1/2 = gaz/vapeurs ; Zones 20/21/22 = poussières combustibles (20 = permanence/longue durée).",
  },
  {
    code: "Q504-01",
    moduleCode: "QHSSE-504",
    segmentCode: "QHSSE-504-C01-S01",
    questionType: "ordering",
    objectiveCode: "Q504-O1",
    competencyCode: "COMP-Q504-1",
    bloomLevel: 3,
    difficulty: 1,
    points: 1,
    sourceCode: "ISO-14001-2015",
    prompt: "Ordonnez dans l'ordre impératif les trois étapes de la séquence environnementale ERC.",
    payload: {
      items: [
        { id: "compenser", label: "Compenser les impacts résiduels" },
        { id: "eviter", label: "Éviter l'impact dès la conception" },
        { id: "reduire", label: "Réduire les impacts inévitables" },
      ],
    },
    correctAnswer: ["eviter", "reduire", "compenser"],
    tolerance: 0,
    explanation: "La séquence ERC impose toujours : 1) Éviter, 2) Réduire, puis 3) Compenser en dernier recours.",
  },
];
