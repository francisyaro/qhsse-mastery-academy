import type { ModuleSeed } from "./types";

export const QHSSE_102: ModuleSeed = {
  code: "QHSSE-102",
  title: "Dangers, risques et principes de prévention",
  summary:
    "Maîtriser la distinction entre danger, exposition, risque et dommage, appliquer les principes généraux de prévention, la hiérarchie des contrôles (NIOSH) et construire une matrice de risques simple.",
  prerequisites: ["QHSSE-101 — Introduction générale au QHSSE (recommandé)."],
  learningObjectives: [
    {
      code: "Q102-O1",
      bloomLevel: 2,
      text: "Différencier avec précision danger, situation dangereuse, événement déclencheur, exposition, risque et dommage.",
    },
    {
      code: "Q102-O2",
      bloomLevel: 3,
      text: "Identifier et classer les principales familles de dangers présents sur un lieu de travail.",
    },
    {
      code: "Q102-O3",
      bloomLevel: 3,
      text: "Estimer un niveau de risque à l'aide des paramètres de probabilité et de gravité dans une matrice simple.",
    },
    {
      code: "Q102-O4",
      bloomLevel: 4,
      text: "Sélectionner des mesures de prévention en appliquant strictement la hiérarchie des mesures de maîtrise.",
    },
  ],
  expectedCompetencies: [
    {
      code: "COMP-Q102-1",
      label: "Distinguer danger, exposition et risque dans un scénario industriel",
      nature: "knowledge",
    },
    {
      code: "COMP-Q102-2",
      label: "Réaliser une cotation initiale de risque et proposer un plan de maîtrise hiérarchisé",
      nature: "simulated_skill",
    },
    {
      code: "COMP-Q102-3",
      label: "Conduire une évaluation des risques sur un site réel avec les travailleurs",
      nature: "field_required",
    },
  ],
  estimatedHours: 18,
  confidenceLevel: "A",
  referenceCodes: ["NIOSH-HOC", "INRS-PGP", "EU-OSHA-RA", "ILO-C155", "ISO-45001-2018"],
  resources: [
    {
      title: "Hierarchy of Controls — NIOSH / CDC",
      resourceType: "guide",
      issuer: "NIOSH / CDC",
      url: "https://www.cdc.gov/niosh/hierarchy-of-controls/about/index.html",
      description: "Référence internationale sur la hiérarchie des mesures de maîtrise des risques.",
      licenseNote: "Domaine public (CDC/NIOSH).",
    },
    {
      title: "Principes généraux de prévention — INRS",
      resourceType: "guide",
      issuer: "INRS",
      url: "https://www.inrs.fr/demarche/principes-generaux/introduction.html",
      description: "Présentation structurée des neuf principes généraux de prévention.",
      licenseNote: "Droits réservés INRS — consultation directe sur inrs.fr.",
    },
  ],
  chapters: [
    {
      code: "QHSSE-102-C01",
      title: "1. Définition du danger",
      summary: "Reconnaître la propriété intrinsèque d'une source susceptible de causer un dommage.",
      segments: [
        {
          code: "QHSSE-102-C01-S01",
          title: "Le danger comme potentiel intrinsèque",
          objective: "Définir un danger et le distinguer d'un événement ou d'une blessure.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Un danger (ou phénomène dangereux) est une source, une situation ou un acte ayant un potentiel intrinsèque de causer un dommage humain, matériel ou environnemental. Le danger existe indépendamment de la présence d'un travailleur : un acide concentré stocké dans un flacon fermé, un câble sous tension de 400 V ou une charge suspendue de 2 tonnes constituent des dangers.",
            },
            {
              type: "callout",
              kind: "warning",
              title: "Erreur fréquente de vocabulaire",
              text: "« Chute de hauteur » ou « électrocution » désignent un événement dangereux ou un dommage, et non le danger lui-même. Le danger est respectivement le travail en hauteur (énergie potentielle gravitationnelle) et le conducteur électrique sous tension.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Nommer le danger",
              prompt: "Dans une menuiserie industrielle, identifiez trois dangers intrinsèques liés aux équipements ou matériaux utilisés.",
              guidance: "1) Lame circulaire en rotation (énergie mécanique). 2) Poussières de bois (agent chimique/cancérigène selon l'essence). 3) Bruit élevé des machines à bois (agent physique).",
            },
          ],
          synthesis: "Le danger est la source potentielle de dommage ; il est présent dès qu'une énergie ou une substance nocive existe sur le site.",
        },
      ],
    },
    {
      code: "QHSSE-102-C02",
      title: "2. Définition du risque",
      summary: "Comprendre le risque comme combinaison de probabilité et de gravité.",
      segments: [
        {
          code: "QHSSE-102-C02-S01",
          title: "Du danger au risque : la logique probabiliste",
          objective: "Expliquer pourquoi un même danger peut générer des niveaux de risque très différents selon les mesures de maîtrise.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Le risque est la combinaison de la probabilité d'occurrence d'un événement dangereux (ou d'une exposition) et de la gravité des dommages qui peuvent en résulter. Un danger identique n'implique pas le même risque selon le contexte : un transformateur haute tension enfermé dans un local verrouillé, signalé et accessible uniquement à du personnel habilité présente un risque résiduel faible, alors que le même équipement laissé ouvert dans un passage fréquenté présente un risque critique.",
            },
            {
              type: "formula",
              expression: "Risque = f (Probabilité d'occurrence × Gravité du dommage)",
              explanation: "Expression conceptuelle utilisée en analyse de risques (le produit matriciel est une convention d'aide à la priorisation, pas une loi physique exacte).",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Comparer deux situations",
              prompt: "Un même fût de solvant inflammable est stocké dans deux ateliers : Atelier A (armoire ventilée coupe-feu, loin de toute source chaude) et Atelier B (à côté d'un poste de soudage). Le danger a-t-il changé ? Le risque a-t-il changé ?",
              guidance: "Le danger intrinsèque (inflammabilité du solvant) est identique dans les deux ateliers. En revanche, la probabilité d'inflammation — donc le risque — est considérablement plus élevée dans l'Atelier B.",
            },
          ],
          synthesis: "On ne supprime pas toujours un danger, mais on peut réduire drastiquement le risque en agissant sur la probabilité d'exposition ou sur la gravité potentielle.",
        },
      ],
    },
    {
      code: "QHSSE-102-C03",
      title: "3. Exposition et conséquences",
      summary: "Analyser la chaîne causale : danger → situation dangereuse → événement → dommage.",
      segments: [
        {
          code: "QHSSE-102-C03-S01",
          title: "Mécanisme d'apparition du dommage",
          objective: "Décomposer un scénario d'accident selon la séquence danger, exposition, événement déclencheur et dommage.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Pour qu'un dommage survienne, une personne (ou un milieu) doit être exposée au danger : c'est la situation dangereuse. Ensuite, un événement déclencheur (glissade, rupture d'un flexible, contact accidentel, panne de ventilation) transforme la situation dangereuse en accident ou en surexposition, entraînant un dommage immédiat (traumatisme, brûlure) ou différé (surdité, pathologie respiratoire).",
            },
            {
              type: "callout",
              kind: "field_example",
              title: "Chaîne causale — Nettoyage d'une cuve",
              text: "Danger : vapeurs toxiques et manque d'oxygène. Situation dangereuse : entrée d'un opérateur dans la cuve sans contrôle d'atmosphère. Événement déclencheur : inhalation de vapeurs concentrées. Dommage : perte de connaissance, asphyxie potentiellement mortelle.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Décomposer un scénario",
              prompt: "Un magasinier marche sur un sol rendu glissant par une fuite d'huile, perd l'équilibre et se fracture le poignet. Identifiez le danger, la situation dangereuse, l'événement déclencheur et le dommage.",
              guidance: "Danger : flaque d'huile (perte d'adhérence). Situation dangereuse : déplacement du magasinier dans la zone souillée. Événement déclencheur : glissade et chute. Dommage : fracture du poignet.",
            },
          ],
          synthesis: "Couper la chaîne le plus en amont possible — supprimer le danger ou empêcher l'exposition — est toujours plus fiable que d'atténuer le dommage après coup.",
        },
      ],
    },
    {
      code: "QHSSE-102-C04",
      title: "4. Identification des dangers",
      summary: "Méthodes systématiques pour repérer les dangers sur un lieu de travail.",
      segments: [
        {
          code: "QHSSE-102-C04-S01",
          title: "Comment repérer les dangers sans angle mort ?",
          objective: "Combiner plusieurs sources d'information (observation, entretiens, FDS, historique d'incidents) pour identifier les dangers.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "L'identification des dangers est l'étape fondatrice de toute évaluation des risques : un danger non identifié ne sera pas maîtrisé. Une méthode robuste combine l'observation directe des activités (y compris les tâches non routinières : maintenance, nettoyage, démarrage/arrêt), l'écoute des travailleurs, l'analyse des fiches de données de sécurité (FDS), des notices machines et de l'historique des accidents et presqu'accidents.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                "Activités routinières et non routinières (pannes, nettoyages, livraisons exceptionnelles).",
                "Zones co-occupées par des sous-traitants ou des visiteurs.",
                "Dangers invisibles ou à effet différé : bruit, poussières fines, gaz inodores, contraintes ergonomiques et psychosociales.",
              ],
            },
            {
              type: "exercise",
              title: "Exercice d'application — Préparer un repérage",
              prompt: "Pourquoi est-il insuffisant d'inspecter un atelier uniquement pendant les heures normales de production ?",
              guidance: "Parce que les opérations de maintenance, de nettoyage haute pression, de changement d'outillage ou de travail de nuit exposent souvent à des dangers spécifiques (consignation, produits chimiques, travail isolé) absents en régime nominal.",
            },
          ],
          synthesis: "Une identification rigoureuse couvre le travail réel, les phases transitoires et les risques à effets différés, toujours avec la participation des opérateurs.",
        },
      ],
    },
    {
      code: "QHSSE-102-C05",
      title: "5. Classification des risques",
      summary: "Organiser les risques par grandes familles pour structurer la prévention.",
      segments: [
        {
          code: "QHSSE-102-C05-S01",
          title: "Les grandes familles de risques professionnels",
          objective: "Classer un risque concret dans la bonne famille (mécanique, physique, chimique, biologique, ergonomique, psychosocial, incendie/explosion).",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "table",
              caption: "Typologie opérationnelle des risques professionnels",
              headers: ["Famille", "Exemples de dangers", "Exemples d'atteintes"],
              rows: [
                ["Mécaniques & chutes", "Pièces en mouvement, hauteur, manutention mécanique", "Écrasement, coupure, polytraumatisme"],
                ["Physiques", "Bruit, vibrations, électricité, chaleur/froid, rayonnements", "Surdité, électrisation, coup de chaleur"],
                ["Chimiques", "Solvants, acides, poussières de silice, fumées de soudage", "Brûlure chimique, intoxication, cancer professionnel"],
                ["Biologiques", "Bactéries, virus, moisissures, eaux usées, déchets de soins", "Infections, allergies respiratoires"],
                ["Ergonomiques", "Port de charges, postures contraignantes, gestes répétitifs", "Troubles musculo-squelettiques (TMS)"],
                ["Incendie / Explosion", "Liquides inflammables, poussières combustibles, gaz", "Brûlures graves, effet de souffle, asphyxie"],
                ["Psychosociaux (RPS)", "Surcharge chronique, violences, manque d'autonomie", "Épuisement professionnel, troubles anxio-dépressifs"],
              ],
            },
            {
              type: "exercise",
              title: "Exercice d'application — Classer quatre expositions",
              prompt: "Associez la bonne famille à chacun des cas : 1) Exposition au bruit d'un concasseur (95 dB(A)) ; 2) Manipulation de ciment frais irritant ; 3) Travail sur échafaudage à 6 m ; 4) Port répété de sacs de 50 kg.",
              guidance: "1) Physique ; 2) Chimique ; 3) Mécanique / chute de hauteur ; 4) Ergonomique (manutention manuelle).",
            },
          ],
          synthesis: "Classer les risques par famille évite les oublis lors des évaluations et oriente vers les bons spécialistes (hygiéniste, ergonome, électricien, médecin du travail).",
        },
      ],
    },
    {
      code: "QHSSE-102-C06",
      title: "6. Probabilité et gravité",
      summary: "Définir des échelles cohérentes pour évaluer et prioriser les risques.",
      segments: [
        {
          code: "QHSSE-102-C06-S01",
          title: "Construire des critères de cotation objectifs",
          objective: "Expliquer comment réduire la subjectivité dans l'estimation de la probabilité et de la gravité.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "B",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Pour comparer des risques différents et décider des priorités d'action, on évalue deux dimensions : la probabilité d'occurrence (qui intègre la fréquence et la durée d'exposition ainsi que la fiabilité des barrières existantes) et la gravité des conséquences potentielles (de l'incident sans arrêt jusqu'au décès ou à l'incapacité permanente).",
            },
            {
              type: "callout",
              kind: "warning",
              title: "Attention aux risques rares mais catastrophiques",
              text: "Un événement de faible probabilité mais de gravité mortelle (ex. explosion d'une chaufferie, chute de 10 m) ne doit jamais être banalisé sous prétexte qu'« il n'y a jamais eu d'accident ici ». La gravité potentielle impose des barrières robustes.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Choisir la bonne gravité",
              prompt: "Un opérateur travaille sans harnais sur une toiture fragile à 8 m de hauteur pendant 15 minutes par mois. La faible fréquence mensuelle réduit-elle la gravité potentielle en cas de chute ?",
              guidance: "Non. La faible durée réduit uniquement la probabilité d'exposition, pas la gravité d'une chute de 8 m qui demeure potentiellement mortelle. Des mesures collectives (filets, garde-corps, nacelle) restent indispensables.",
            },
          ],
          synthesis: "Des échelles de probabilité et de gravité clairement définies par écrit rendent l'évaluation transparente, reproductible et utile à la décision.",
        },
      ],
    },
    {
      code: "QHSSE-102-C07",
      title: "7. Principes généraux de prévention",
      summary: "Connaître la logique des neuf principes généraux de prévention.",
      segments: [
        {
          code: "QHSSE-102-C07-S01",
          title: "Les 9 principes généraux de prévention appliqués au quotidien",
          objective: "Énoncer et illustrer l'ordre logique des principes généraux de prévention.",
          bloomLevel: 2,
          estimatedMinutes: 20,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Issus de la directive-cadre européenne 89/391/CEE et repris dans le Code du travail français ainsi que dans les démarches promues par l'INRS et l'EU-OSHA, les neuf principes généraux de prévention fixent une méthode ordonnée pour concevoir et améliorer les situations de travail :",
            },
            {
              type: "list",
              ordered: true,
              items: [
                "Éviter les risques (supprimer le danger ou l'exposition).",
                "Évaluer les risques qui ne peuvent pas être évités.",
                "Combattre les risques à la source.",
                "Adapter le travail à l'homme (conception des postes, équipements, méthodes).",
                "Tenir compte de l'état d'évolution de la technique.",
                "Remplacer ce qui est dangereux par ce qui n'est pas dangereux ou moins dangereux.",
                "Planifier la prévention (cohérence technique, organisation, conditions de travail, relations sociales).",
                "Prendre des mesures de protection collective en leur donnant la priorité sur la protection individuelle.",
                "Donner les instructions appropriées aux travailleurs.",
              ],
            },
            {
              type: "exercise",
              title: "Exercice d'application — Appliquer les principes",
              prompt: "Un atelier utilise un dégraissant contenant un solvant toxique. Classez ces trois actions du plus fidèle au moins fidèle aux principes de prévention : A) Fournir des masques respiratoires ; B) Remplacer le solvant par une fontaine biologique lessivielle ; C) Installer une aspiration captant les vapeurs à la source.",
              guidance: "Ordre de priorité : 1) B (substitution / éviter le risque) ; 2) C (combattre à la source / protection collective) ; 3) A (protection individuelle en dernier recours).",
            },
          ],
          synthesis: "Les principes généraux de prévention privilégient systématiquement la conception sûre et la protection collective avant de compter sur la vigilance individuelle.",
        },
      ],
    },
    {
      code: "QHSSE-102-C08",
      title: "8. Hiérarchie des mesures de maîtrise",
      summary: "Appliquer le modèle international NIOSH des cinq niveaux de contrôle.",
      segments: [
        {
          code: "QHSSE-102-C08-S01",
          title: "Les 5 niveaux de la hiérarchie des contrôles (NIOSH)",
          objective: "Classer toute mesure de prévention dans la hiérarchie NIOSH et justifier pourquoi les niveaux supérieurs sont plus fiables.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "table",
              caption: "Hiérarchie des mesures de maîtrise (d'après CDC / NIOSH)",
              headers: ["Niveau", "Mesure", "Principe", "Exemple concret (bruit)"],
              rows: [
                ["1 (plus efficace)", "Élimination", "Supprimer physiquement le danger", "Supprimer une opération bruyante de martelage"],
                ["2", "Substitution", "Remplacer par un procédé moins dangereux", "Remplacer le rivetage par le vissage silencieux"],
                ["3", "Mesures techniques (Ingénierie)", "Isoler les personnes du danger", "Encoffrer la machine et traiter l'acoustique du local"],
                ["4", "Mesures organisationnelles", "Modifier la façon de travailler", "Rotation des postes, limitation de la durée d'exposition, signalisation"],
                ["5 (dernier recours)", "EPI", "Protéger individuellement le travailleur", "Port de bouchons d'oreilles ou de casques antibruit"],
              ],
            },
            {
              type: "callout",
              kind: "key_takeaway",
              title: "Pourquoi les EPI arrivent en dernier ?",
              text: "Un EPI ne supprime pas le danger : s'il est mal ajusté, retiré par inconfort ou endommagé, la protection disparaît instantanément. Les EPI restent essentiels pour les risques résiduels ou les interventions temporaires, en complément des niveaux supérieurs.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Travail en hauteur",
              prompt: "Pour remplacer des luminaires situés à 5 m de hauteur dans un entrepôt, proposez une mesure de niveau 1 ou 3 et une mesure de niveau 5.",
              guidance: "Niveau 1/3 : abaisser les luminaires par treuil motorisé (élimine le travail en hauteur) ou utiliser une plateforme élévatrice mobile de personnel (PEMP) avec garde-corps (ingénierie / EPC). Niveau 5 : harnais antichute avec point d'ancrage certifié.",
            },
          ],
          synthesis: "Plus une mesure agit en haut de la hiérarchie NIOSH, moins elle dépend de la vigilance humaine et plus elle est fiable dans la durée.",
        },
      ],
    },
    {
      code: "QHSSE-102-C09",
      title: "9. Introduction aux matrices de risques",
      summary: "Utiliser une matrice 4×4 pour hiérarchiser les actions de prévention.",
      segments: [
        {
          code: "QHSSE-102-C09-S01",
          title: "Construire et lire une matrice de risques 4×4",
          objective: "Calculer une criticité initiale et résiduelle dans une matrice 4×4 et en déduire une priorité d'action.",
          bloomLevel: 3,
          estimatedMinutes: 20,
          confidenceLevel: "B",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Une matrice de risques croise la probabilité (P, de 1 à 4) et la gravité (G, de 1 à 4) pour obtenir un indice de criticité C = P × G (de 1 à 16). Cet outil simple aide à prioriser les ressources : les risques critiques (12–16) exigent une action immédiate ou l'arrêt de la tâche ; les risques élevés (6–9) requièrent un plan d'action planifié ; les risques faibles (1–4) font l'objet d'une surveillance de routine.",
            },
            {
              type: "table",
              caption: "Exemple de matrice de risques 4×4 (indice C = P × G)",
              headers: ["Probabilité \\ Gravité", "1 — Mineure", "2 — Modérée", "3 — Grave", "4 — Mortelle / Catastrophique"],
              rows: [
                ["4 — Très probable", "4 (Faible)", "8 (Élevé)", "12 (Critique)", "16 (Critique)"],
                ["3 — Probable", "3 (Faible)", "6 (Élevé)", "9 (Élevé)", "12 (Critique)"],
                ["2 — Peu probable", "2 (Faible)", "4 (Faible)", "6 (Élevé)", "8 (Élevé)"],
                ["1 — Rare", "1 (Faible)", "2 (Faible)", "3 (Faible)", "4 (Vigilance majeure)"],
              ],
            },
            {
              type: "callout",
              kind: "warning",
              title: "Limite des matrices",
              text: "Une matrice ne remplace pas le jugement technique : un score de 4 obtenu par P=1 × G=4 (événement rare mais mortel) ne doit jamais être traité comme un risque banal (P=4 × G=1).",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Cotation initiale et résiduelle",
              prompt: "Sur un quai de chargement, la chute d'un chariot dans le vide est cotée P=3, G=4. Quelle est la criticité initiale ? Après installation d'un système de blocage de roue et de barrières asservies, P passe à 1 (G reste 4). Que devient la criticité et quelle vigilance maintenir ?",
              guidance: "Initiale : 3 × 4 = 12 (Critique, action immédiate). Résiduelle : 1 × 4 = 4, mais la gravité restant mortelle (G=4), une vérification périodique des barrières et de la procédure de quai demeure obligatoire.",
            },
          ],
          synthesis: "La matrice de risques est un outil de priorisation et de dialogue, jamais une fin en soi : toute cotation élevée doit déboucher sur des actions concrètes et vérifiées.",
        },
      ],
    },
    {
      code: "QHSSE-102-C10",
      title: "10. Études de cas",
      summary: "Appliquer l'ensemble de la démarche sur une situation industrielle réaliste.",
      segments: [
        {
          code: "QHSSE-102-C10-S01",
          title: "Étude de cas — Atelier de maintenance mécanique",
          objective: "Analyser un cas complet : identifier les dangers, coter les risques et proposer des mesures hiérarchisées.",
          bloomLevel: 4,
          estimatedMinutes: 25,
          confidenceLevel: "B",
          contentBlocks: [
            {
              type: "callout",
              kind: "field_example",
              title: "Scénario — Maintenance d'une presse hydraulique",
              text: "Un technicien intervient sur une presse hydraulique de 40 tonnes pour remplacer un joint qui fuit. L'alimentation électrique a été coupée sur le bouton d'arrêt normal (sans cadenassage au sectionneur), la pression hydraulique résiduelle n'a pas été purgée, le sol autour de la presse est couvert d'huile et le technicien travaille seul en fin d'équipe.",
            },
            {
              type: "exercise",
              title: "Travail dirigé — Analyse complète du scénario",
              prompt: "1) Listez trois dangers majeurs présents. 2) Pour le risque d'écrasement par remise en marche ou chute du coulisseau, proposez une cotation initiale (P, G). 3) Proposez un plan de maîtrise respectant la hiérarchie NIOSH.",
              guidance: "1) Énergie électrique (remise en marche intempestive), énergie hydraulique/gravitationnelle (chute du coulisseau), sol glissant (huile) + travail isolé. 2) Cotation initiale : P=3, G=4 → C=12 (Critique). 3) Ingénierie : consignation cadenassée (LOTO) au sectionneur, purge de pression et calage mécanique du coulisseau ; Organisation : procédure d'intervention à deux ou dispositif d'alerte travailleur isolé, nettoyage/absorption de l'huile avant intervention ; EPI : chaussures antidérapantes, gants adaptés.",
            },
          ],
          synthesis: "Une analyse de risques rigoureuse identifie toutes les sources d'énergie (y compris résiduelles) et combine barrières techniques, organisationnelles et individuelles.",
        },
      ],
    },
  ],
};
