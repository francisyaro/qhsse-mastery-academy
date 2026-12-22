import type { PlacedModuleSeed } from "./semester1-modules.ts";

export const SEMESTER2_NEW_MODULES: PlacedModuleSeed[] = [
  // =========================================================================
  // UE04 — Sciences fondamentales appliquées II
  // =========================================================================
  {
    semesterCode: "N1-S2",
    ueCode: "N1-S2-UE04",
    code: "QHSSE-109",
    title: "Biologie humaine et toxicologie introductive",
    summary:
      "Comprendre les grandes fonctions physiologiques exposées au travail, les trois voies de pénétration des toxiques, la distinction effets aigus/chroniques et la notion de dose.",
    prerequisites: ["QHSSE-104 — Chimie appliquée au QHSSE."],
    learningObjectives: [
      { code: "Q109-O1", bloomLevel: 2, text: "Identifier les trois principales voies de pénétration des agents chimiques dans l'organisme." },
      { code: "Q109-O2", bloomLevel: 2, text: "Distinguer toxicité aiguë, toxicité chronique et effets cancérogènes/mutagènes/reprotoxiques (CMR)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q109-1", label: "Relier voies de pénétration biologique et mesures de prévention adaptées", nature: "knowledge" },
    ],
    estimatedHours: 24,
    confidenceLevel: "A",
    referenceCodes: ["WHO-OSH", "INRS-CHIM"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-109-C01",
        title: "1. Voies de pénétration et organes cibles",
        summary: "Inhalation, voie cutanée et ingestion en milieu professionnel.",
        segments: [
          {
            code: "QHSSE-109-C01-S01",
            title: "Les trois voies d'entrée des agents toxiques",
            objective: "Associer chaque voie de pénétration aux situations de travail correspondantes.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "table",
                caption: "Voies de pénétration en toxicologie professionnelle",
                headers: ["Voie", "Importance en entreprise", "Exemples de mesures"],
                rows: [
                  ["Respiratoire (inhalation)", "Première voie en milieu professionnel (gaz, vapeurs, poussières fines)", "Captage à la source, ventilation, APR si risque résiduel"],
                  ["Cutanée (peau / muqueuses)", "Très fréquente (solvants, pesticides, acides) même sur peau intacte", "Substitution, gants adaptés, lavage sans solvant"],
                  ["Digestive (ingestion)", "Souvent accidentelle (mains souillées, transvasement)", "Interdiction de manger/fumer au poste, hygiène des mains"],
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Hygiène au poste",
                prompt: "Pourquoi est-il strictement interdit de manger ou de boire dans un atelier de soudage ou de manipulation de plomb ?",
                guidance: "Pour bloquer la voie digestive (ingestion indirecte de poussières métalliques toxiques présentes sur les mains ou les surfaces).",
              },
            ],
            synthesis: "Protéger efficacement un travailleur impose d'identifier toutes les voies de pénétration possibles, en particulier l'inhalation et le passage cutané.",
          },
        ],
      },
    ],
  },
  {
    semesterCode: "N1-S2",
    ueCode: "N1-S2-UE04",
    code: "QHSSE-110",
    title: "Statistiques descriptives appliquées au QHSSE",
    summary:
      "Exploiter les données QHSSE avec rigueur : moyenne, médiane, dispersion, taux de fréquence (TF), taux de gravité (TG) et diagramme de Pareto.",
    prerequisites: ["QHSSE-106 — Mathématiques appliquées."],
    learningObjectives: [
      { code: "Q110-O1", bloomLevel: 3, text: "Calculer et interpréter les indicateurs TF et TG ainsi que leurs limites." },
      { code: "Q110-O2", bloomLevel: 3, text: "Utiliser un diagramme de Pareto pour prioriser les causes récurrentes d'incidents." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q110-1", label: "Calculer et interpréter les indicateurs statistiques QHSSE de base", nature: "knowledge" },
    ],
    estimatedHours: 20,
    confidenceLevel: "A",
    referenceCodes: ["ILO-OSH-2001", "INRS-PGP"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-110-C01",
        title: "1. Taux de gravité (TG) et analyse de Pareto",
        summary: "Compléter le taux de fréquence par la gravité et la priorisation 80/20.",
        segments: [
          {
            code: "QHSSE-110-C01-S01",
            title: "Calculer le Taux de Gravité (TG) et éviter les biais d'interprétation",
            objective: "Calculer le TG et expliquer pourquoi moyenne et médiane donnent des éclairages complémentaires.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "formula",
                expression: "TG = (Nombre de jours perdus par incapacité temporaire × 1 000) / Nombre d'heures travaillées",
                explanation: "Mesure le nombre de journées perdues pour 1 000 heures travaillées (convention classique).",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Calcul du TG",
                prompt: "Un site enregistre 100 jours d'arrêt de travail pour 200 000 heures travaillées. Calculez son Taux de Gravité (TG).",
                guidance: "TG = (100 × 1 000) / 200 000 = 0,5 jour perdu pour 1 000 heures travaillées.",
              },
            ],
            synthesis: "Les indicateurs statistiques orientent l'action lorsqu'ils sont croisés avec une analyse qualitative des risques graves potentiels.",
          },
        ],
      },
    ],
  },
  // =========================================================================
  // UE05 — Piliers QHSSE et cadre juridique
  // =========================================================================
  {
    semesterCode: "N1-S2",
    ueCode: "N1-S2-UE05",
    code: "QHSSE-111",
    title: "Fondamentaux de la qualité",
    summary:
      "Maîtriser les principes du management de la qualité : orientation client, approche processus, cycle PDCA, traitement des non-conformités et outils de résolution de problèmes (5 Pourquoi, Ishikawa).",
    prerequisites: ["QHSSE-101."],
    learningObjectives: [
      { code: "Q111-O1", bloomLevel: 2, text: "Expliquer le cycle PDCA et la différence entre correction immédiate et action corrective." },
      { code: "Q111-O2", bloomLevel: 3, text: "Structurer une recherche de causes racines à l'aide des 5 Pourquoi ou du diagramme d'Ishikawa (5M)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q111-1", label: "Appliquer les outils fondamentaux de la qualité (PDCA, 5M, action corrective)", nature: "knowledge" },
    ],
    estimatedHours: 22,
    confidenceLevel: "A",
    referenceCodes: ["ISO-9001-2015"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-111-C01",
        title: "1. Approche processus, PDCA et action corrective",
        summary: "Traiter la cause racine plutôt que le seul symptôme.",
        segments: [
          {
            code: "QHSSE-111-C01-S01",
            title: "Correction vs Action corrective : une distinction clé en Qualité",
            objective: "Différencier la correction d'une non-conformité de l'action corrective visant sa cause racine.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Lorsqu'un lot défectueux est détecté, le mettre en quarantaine ou le retoucher constitue une correction (elle traite le symptôme). L'action corrective consiste à rechercher la cause racine (ex. dérive d'étalonnage d'une sonde) et à la supprimer pour empêcher la réapparition du défaut.",
              },
              {
                type: "callout",
                kind: "key_takeaway",
                title: "Les 5M du diagramme d'Ishikawa",
                text: "Matière, Milieu, Méthode, Matériel (Machine), Main-d'œuvre : cinq familles pour explorer méthodiquement toutes les causes potentielles d'un problème.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Correction ou action corrective ?",
                prompt: "Un client reçoit un colis avec une mauvaise étiquette. Réimprimer et renvoyer la bonne étiquette est-il une correction ou une action corrective ?",
                guidance: "C'est une correction (elle résout le cas ponctuel). Modifier le logiciel d'expédition pour verrouiller le scan code-barres avant impression est une action corrective.",
              },
            ],
            synthesis: "La qualité durable repose sur l'amélioration continue (PDCA) et l'élimination des causes racines.",
          },
        ],
      },
    ],
  },
  {
    semesterCode: "N1-S2",
    ueCode: "N1-S2-UE05",
    code: "QHSSE-112",
    title: "Fondamentaux de l'environnement",
    summary:
      "Comprendre les notions d'aspect et d'impact environnemental, la hiérarchie de gestion des déchets, la protection de l'eau/air/sols et les principes d'ISO 14001.",
    prerequisites: ["QHSSE-101."],
    learningObjectives: [
      { code: "Q112-O1", bloomLevel: 2, text: "Distinguer un aspect environnemental (cause liée à l'activité) d'un impact environnemental (effet sur le milieu)." },
      { code: "Q112-O2", bloomLevel: 3, text: "Appliquer la hiérarchie des modes de traitement des déchets (prévention avant élimination)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q112-1", label: "Identifier aspects/impacts environnementaux et hiérarchiser la gestion des déchets", nature: "knowledge" },
    ],
    estimatedHours: 22,
    confidenceLevel: "A",
    referenceCodes: ["ISO-14001-2015", "WHO-ENV"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-112-C01",
        title: "1. Aspects, impacts environnementaux et hiérarchie des déchets",
        summary: "Relier une activité industrielle à ses effets sur les milieux naturels.",
        segments: [
          {
            code: "QHSSE-112-C01-S01",
            title: "Aspect vs Impact et pyramide des déchets",
            objective: "Qualifier un aspect et un impact environnemental et ordonner les modes de gestion des déchets.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "En management environnemental (principes ISO 14001), un aspect environnemental est l'élément d'une activité susceptible d'interagir avec l'environnement (ex. rejet d'eaux huileuses, émission de fumées) ; l'impact environnemental est la modification qui en résulte sur le milieu (ex. pollution d'un cours d'eau, acidification).",
              },
              {
                type: "list",
                ordered: true,
                items: [
                  "Prévention / réduction à la source (le meilleur déchet est celui qu'on ne produit pas).",
                  "Réemploi / réutilisation.",
                  "Recyclage matière.",
                  "Valorisation énergétique.",
                  "Élimination contrôlée (dernier recours, filière agréée pour les déchets dangereux).",
                ],
              },
              {
                type: "exercise",
                title: "Exercice d'application — Aspect ou impact ?",
                prompt: "Pour un groupe électrogène industriel, identifiez un aspect environnemental et l'impact environnemental associé.",
                guidance: "Aspect : fuite de gasoil au sol ou émission de gaz d'échappement. Impact : contamination du sol/nappe phréatique ou contribution à la pollution atmosphérique.",
              },
            ],
            synthesis: "Maîtriser les aspects environnementaux à la source prévient les pollutions durables et réduit les coûts de traitement des déchets.",
          },
        ],
      },
    ],
  },
  {
    semesterCode: "N1-S2",
    ueCode: "N1-S2-UE05",
    code: "QHSSE-113",
    title: "Introduction au droit du travail et à la conformité SST",
    summary:
      "Comprendre la hiérarchie des normes juridiques, l'articulation entre conventions OIT et droit national, les pouvoirs de l'inspection du travail et la veille réglementaire.",
    prerequisites: ["QHSSE-101 et QHSSE-103."],
    learningObjectives: [
      { code: "Q113-O1", bloomLevel: 2, text: "Situer les conventions internationales (OIT), lois nationales, décrets et règlements intérieurs dans la hiérarchie des normes." },
      { code: "Q113-O2", bloomLevel: 2, text: "Expliquer les missions de conseil et de contrôle de l'inspection du travail (OIT C081)." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q113-1", label: "Situer les obligations juridiques fondamentales en santé et sécurité au travail", nature: "knowledge" },
    ],
    estimatedHours: 20,
    confidenceLevel: "A",
    referenceCodes: ["ILO-C155", "ILO-C081"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-113-C01",
        title: "1. Hiérarchie des normes et inspection du travail",
        summary: "Comprendre comment les textes juridiques s'imposent à l'entreprise.",
        segments: [
          {
            code: "QHSSE-113-C01-S01",
            title: "De la convention OIT au règlement intérieur d'entreprise",
            objective: "Expliquer pourquoi un règlement intérieur ne peut jamais réduire les droits garantis par la loi.",
            bloomLevel: 2,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "Les textes juridiques obéissent à une hiérarchie : Constitution et conventions internationales ratifiées (ex. conventions OIT C155, C081), puis lois (Code du travail), décrets et arrêtés d'application, conventions collectives et enfin règlement intérieur de l'entreprise. Un texte inférieur ne peut jamais contredire un texte supérieur dans un sens moins protecteur.",
              },
              {
                type: "callout",
                kind: "regulation",
                title: "Inspection du travail (OIT C081)",
                text: "L'inspection du travail exerce à la fois une mission de contrôle de l'application des dispositions légales et une mission d'information et de conseil technique auprès des employeurs et des travailleurs.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Conformité d'un règlement interne",
                prompt: "Une clause du règlement intérieur prévoit que les salariés paient 50 % de leurs casques de chantier. Est-elle conforme aux principes du droit du travail et de l'OIT C155 ?",
                guidance: "Non : une règle interne ne peut pas déroger à l'obligation légale de fourniture gratuite des EPI par l'employeur.",
              },
            ],
            synthesis: "La veille réglementaire continue est indispensable pour adapter les pratiques de l'entreprise aux exigences légales de son pays d'implantation.",
          },
        ],
      },
    ],
  },
  {
    semesterCode: "N1-S2",
    ueCode: "N1-S2-UE05",
    code: "QHSSE-114",
    title: "Introduction à l'hygiène industrielle",
    summary:
      "Découvrir la démarche en quatre temps de l'hygiène industrielle (anticiper, reconnaître, évaluer, maîtriser) et les principes de ventilation et de captage des polluants.",
    prerequisites: ["QHSSE-104 et QHSSE-109."],
    learningObjectives: [
      { code: "Q114-O1", bloomLevel: 2, text: "Énoncer les quatre étapes de la démarche d'hygiène industrielle." },
      { code: "Q114-O2", bloomLevel: 3, text: "Justifier la supériorité du captage localisé à la source sur la ventilation générale par dilution." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q114-1", label: "Expliquer les principes de base de l'hygiène industrielle et du captage à la source", nature: "knowledge" },
    ],
    estimatedHours: 22,
    confidenceLevel: "A",
    referenceCodes: ["NIOSH-HOC", "INRS-CHIM", "WHO-OSH"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-114-C01",
        title: "1. Démarche d'hygiène industrielle et captage à la source",
        summary: "Anticiper, reconnaître, évaluer, maîtriser les expositions professionnelles.",
        segments: [
          {
            code: "QHSSE-114-C01-S01",
            title: "Ventilation générale vs captage localisé à la source",
            objective: "Expliquer pourquoi capter un polluant au plus près de sa source protège mieux les voies respiratoires.",
            bloomLevel: 3,
            estimatedMinutes: 15,
            confidenceLevel: "A",
            contentBlocks: [
              {
                type: "paragraph",
                text: "L'hygiène industrielle suit quatre étapes : Anticiper (dès la conception), Reconnaître (identifier les agents chimiques, physiques et biologiques), Évaluer (mesurer et comparer aux valeurs limites) et Maîtriser (agir selon la hiérarchie des contrôles). Pour les fumées de soudage ou poussières de silice, le captage localisé à la source (hotte, bras aspirant) intercepte le polluant avant qu'il n'atteigne la zone respiratoire de l'opérateur, contrairement à la ventilation générale qui ne fait que le diluer dans tout le local.",
              },
              {
                type: "exercise",
                title: "Exercice d'application — Poste de soudage",
                prompt: "Pour capter des fumées de soudage, vaut-il mieux ouvrir une fenêtre à 10 mètres ou installer un bras d'aspiration positionné au plus près de l'arc ?",
                guidance: "Le bras d'aspiration au plus près de la source : il capte les fumées avant qu'elles ne passent devant le visage du soudeur.",
              },
            ],
            synthesis: "En hygiène industrielle, capter au plus près de l'émission avec un rejet filtré est nettement plus efficace et économique que la simple dilution.",
          },
        ],
      },
    ],
  },
  // =========================================================================
  // UE06 — Projet de synthèse Niveau 1
  // =========================================================================
  {
    semesterCode: "N1-S2",
    ueCode: "N1-S2-UE06",
    code: "QHSSE-115",
    title: "Projet de synthèse — Niveau 1 (Fondamentaux QHSSE)",
    summary:
      "Intégrer l'ensemble des acquis des deux semestres sur le diagnostic complet d'une PME industrielle fictive : dangers, risques, chimie/physique, statistiques TF/TG, qualité, environnement et plan d'action priorisé.",
    prerequisites: ["Validation recommandée des modules QHSSE-101 à QHSSE-114."],
    learningObjectives: [
      { code: "Q115-O1", bloomLevel: 4, text: "Analyser de manière intégrée une entreprise fictive sous les cinq dimensions QHSSE." },
      { code: "Q115-O2", bloomLevel: 5, text: "Prioriser un plan d'action réaliste respectant la hiérarchie des contrôles et les obligations légales." },
    ],
    expectedCompetencies: [
      { code: "COMP-Q115-1", label: "Produire un diagnostic QHSSE introductif intégré sur cas simulé", nature: "simulated_skill" },
      { code: "COMP-Q115-2", label: "Conduire un diagnostic complet sur un site industriel réel", nature: "field_required" },
    ],
    estimatedHours: 30,
    confidenceLevel: "B",
    referenceCodes: ["ILO-OSH-2001", "NIOSH-HOC", "ISO-9001-2015", "ISO-14001-2015", "ISO-45001-2018"],
    resources: [],
    chapters: [
      {
        code: "QHSSE-115-C01",
        title: "1. Étude de cas intégrée — PME « Atelier Métal & Peinture du Faso » (fictive)",
        summary: "Mobiliser tous les outils du Niveau 1 sur un cas multidisciplinaire fictif.",
        segments: [
          {
            code: "QHSSE-115-C01-S01",
            title: "Cahier des charges du diagnostic QHSSE Niveau 1",
            objective: "Structurer un diagnostic complet couvrant SST, hygiène, qualité, environnement et indicateurs.",
            bloomLevel: 5,
            estimatedMinutes: 30,
            confidenceLevel: "B",
            contentBlocks: [
              {
                type: "callout",
                kind: "field_example",
                title: "Données fictives de l'entreprise étudiée",
                text: "PME fictive de 60 salariés spécialisée en chaudronnerie et peinture industrielle (120 000 h travaillées/an). Constats : 3 accidents avec arrêt (90 jours perdus), niveau sonore de 88 dB(A) en atelier meulage, stockage côte à côte d'acides et de bidons d'eau de Javel, absence de bac de rétention sous la cabine de peinture, 8 % de retouches qualité sur les soudures et aucun registre de presqu'accidents.",
              },
              {
                type: "exercise",
                title: "Livrable de synthèse Niveau 1",
                prompt: "1) Calculez le TF et le TG annuels. 2) Identifiez l'incompatibilité chimique immédiate à corriger. 3) Proposez 4 actions prioritaires couvrant Sécurité, Hygiène/Santé, Qualité et Environnement selon la hiérarchie NIOSH.",
                guidance: "1) TF = (3 × 1 000 000) / 120 000 = 25 ; TG = (90 × 1 000) / 120 000 = 0,75. 2) Séparer immédiatement acides et eau de Javel (risque de dégagement de dichlore toxique). 3) Hygiène/Bruit : encoffrement/isolation + protecteurs auditifs à 88 dB(A) ; Environnement : bacs de rétention + filière déchets dangereux ; Qualité : analyse 5M des 8 % de retouches ; SST : registre presqu'accidents sans blâme + évaluation des risques.",
              },
            ],
            synthesis: "Ce projet de synthèse prépare directement à l'examen final du Niveau 1 et démontre votre capacité à articuler sciences, prévention et management.",
          },
        ],
      },
    ],
  },
];
