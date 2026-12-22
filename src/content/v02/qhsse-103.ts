import type { ModuleSeed } from "./types";

export const QHSSE_103: ModuleSeed = {
  code: "QHSSE-103",
  title: "Fondamentaux de la santé et sécurité au travail",
  summary:
    "Comprendre les fondements de la santé au travail, distinguer accidents du travail et maladies professionnelles, identifier les facteurs de risques, clarifier les responsabilités, l'organisation de la prévention, la culture de sécurité et les inspections.",
  prerequisites: ["QHSSE-101 et QHSSE-102 (recommandés)."],
  learningObjectives: [
    {
      code: "Q103-O1",
      bloomLevel: 2,
      text: "Expliquer les objectifs de la santé au travail selon l'OMS et l'OIT et différencier accident du travail, maladie professionnelle et presqu'accident.",
    },
    {
      code: "Q103-O2",
      bloomLevel: 2,
      text: "Décrire les responsabilités respectives de l'employeur, de l'encadrement, des travailleurs et des instances représentatives.",
    },
    {
      code: "Q103-O3",
      bloomLevel: 3,
      text: "Identifier les marqueurs d'une culture de sécurité positive et les leviers d'organisation de la prévention.",
    },
    {
      code: "Q103-O4",
      bloomLevel: 4,
      text: "Préparer et structurer une inspection générale de lieu de travail en priorisant les constats.",
    },
  ],
  expectedCompetencies: [
    {
      code: "COMP-Q103-1",
      label: "Maîtriser les notions fondamentales de SST (AT, MP, responsabilités, culture)",
      nature: "knowledge",
    },
    {
      code: "COMP-Q103-2",
      label: "Analyser une situation de travail et structurer un compte rendu d'inspection",
      nature: "simulated_skill",
    },
    {
      code: "COMP-Q103-3",
      label: "Réaliser une inspection terrain et animer un plan d'action avec les équipes",
      nature: "field_required",
    },
  ],
  estimatedHours: 18,
  confidenceLevel: "A",
  referenceCodes: ["ILO-C155", "ILO-C187", "ILO-OSH-2001", "WHO-OSH", "INRS-PGP", "EU-OSHA-RA"],
  resources: [
    {
      title: "Convention OIT n° 155 sur la sécurité et la santé des travailleurs",
      resourceType: "reglementation",
      issuer: "OIT / ILO",
      url: "https://normlex.ilo.org/dyn/normlex/fr/f?p=NORMLEXPUB:12100:0::NO::P12100_ILO_CODE:C155",
      description: "Convention fondamentale de l'OIT définissant les obligations de politique nationale et d'entreprise.",
      licenseNote: "Texte international public (OIT).",
    },
    {
      title: "Santé au travail — Portail OMS",
      resourceType: "guide",
      issuer: "OMS / WHO",
      url: "https://www.who.int/health-topics/occupational-health",
      description: "Vue mondiale sur les déterminants de la santé au travail et la prévention des maladies professionnelles.",
      licenseNote: "Publication OMS — attribution requise.",
    },
  ],
  chapters: [
    {
      code: "QHSSE-103-C01",
      title: "1. Introduction à la santé au travail",
      summary: "La santé au travail au-delà de la simple absence d'accident.",
      segments: [
        {
          code: "QHSSE-103-C01-S01",
          title: "Définition et finalités de la santé au travail",
          objective: "Expliquer pourquoi la santé au travail englobe la prévention primaire, le suivi médical et l'adaptation du travail à l'individu.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Selon l'Organisation mondiale de la Santé (OMS) et l'OIT, la santé au travail vise la promotion et le maintien du plus haut degré de bien-être physique, mental et social des travailleurs dans toutes les professions, la prévention des altérations de santé causées par les conditions de travail et l'adaptation du travail à la personne humaine.",
            },
            {
              type: "callout",
              kind: "key_takeaway",
              title: "Prévention primaire, secondaire et tertiaire",
              text: "La prévention primaire supprime ou réduit les risques avant toute atteinte (prioritaire). La prévention secondaire dépiste précocement une exposition ou un trouble (suivi médical, métrologie). La prévention tertiaire limite les séquelles et favorise le maintien ou le retour en emploi.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Situer trois actions",
              prompt: "Classez en prévention primaire, secondaire ou tertiaire : 1) Remplacer une colle neurotoxique par une colle aqueuse ; 2) Audiométrie annuelle des opérateurs exposés au bruit ; 3) Aménagement d'un poste après une lombalgie chronique.",
              guidance: "1) Primaire ; 2) Secondaire ; 3) Tertiaire.",
            },
          ],
          synthesis: "La santé au travail est une discipline pluridisciplinaire (médecine du travail, hygiène, ergonomie, ingénierie) centrée sur la prévention primaire.",
        },
      ],
    },
    {
      code: "QHSSE-103-C02",
      title: "2. Accidents du travail",
      summary: "Définition, typologie, indicateurs de base et valeur des presqu'accidents.",
      segments: [
        {
          code: "QHSSE-103-C02-S01",
          title: "Comprendre l'accident du travail et le presqu'accident",
          objective: "Distinguer accident avec arrêt, sans arrêt, de trajet et presqu'accident, et expliquer l'intérêt de remonter les presqu'accidents.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Un accident du travail (AT) est un événement soudain survenu par le fait ou à l'occasion du travail qui cause une lésion corporelle ou psychologique. On distingue généralement les accidents avec arrêt de travail, les accidents bénins (soins sans arrêt) et les accidents de trajet (selon la législation nationale applicable). Le presqu'accident (near miss) n'entraîne pas de blessure, mais révèle une faille réelle du système de prévention.",
            },
            {
              type: "formula",
              expression: "TF = (Nombre d'AT avec arrêt × 1 000 000) / Nombre d'heures travaillées",
              explanation: "Taux de fréquence (TF) classique en santé-sécurité. Utile pour suivre une tendance, mais insuffisant seul : il mesure les échecs passés (indicateur réactif) et non les risques graves latents.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Calculer un taux de fréquence",
              prompt: "Une entreprise totalise 250 000 heures travaillées sur un an et enregistre 5 accidents du travail avec arrêt. Calculez son taux de fréquence (TF) pour 1 000 000 d'heures travaillées.",
              guidance: "TF = (5 × 1 000 000) / 250 000 = 20 accidents avec arrêt par million d'heures travaillées.",
            },
          ],
          synthesis: "Analyser les presqu'accidents et compléter les taux d'accidents par des indicateurs proactifs évite d'attendre le drame pour agir.",
        },
      ],
    },
    {
      code: "QHSSE-103-C03",
      title: "3. Maladies professionnelles",
      summary: "Expositions chroniques, temps de latence et sous-déclaration.",
      segments: [
        {
          code: "QHSSE-103-C03-S01",
          title: "Spécificités des maladies professionnelles",
          objective: "Expliquer ce qui différencie une maladie professionnelle d'un accident du travail et pourquoi elles sont souvent sous-estimées.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Contrairement à l'accident du travail, qui est soudain, la maladie professionnelle (MP) résulte habituellement d'une exposition prolongée ou répétée à un agent nocif (poussières de silice, bruit, solvants, gestes répétitifs, agents biologiques). Les symptômes peuvent apparaître des mois, voire des décennies après l'exposition (ex. pathologies liées à l'amiante ou à la silice cristalline).",
            },
            {
              type: "callout",
              kind: "warning",
              title: "Enjeu majeur de santé publique",
              text: "Selon les estimations conjointes OMS/OIT, la grande majorité des décès liés au travail dans le monde sont imputables à des maladies liées au travail plutôt qu'aux accidents aigus. Négliger l'hygiène industrielle et l'ergonomie laisse donc intacte la première cause de mortalité professionnelle.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Accident ou maladie professionnelle ?",
              prompt: "Un soudeur subit un coup d'arc oculaire aigu dans l'après-midi, tandis qu'un collègue développe après 12 ans une perte auditive bilatérale irréversible. Qualifiez chaque atteinte.",
              guidance: "Le coup d'arc oculaire (événement soudain daté) relève de l'accident du travail ; la surdité progressive après 12 ans d'exposition au bruit relève de la maladie professionnelle.",
            },
          ],
          synthesis: "Prévenir les maladies professionnelles exige de mesurer et réduire les expositions chroniques bien avant l'apparition des premiers symptômes.",
        },
      ],
    },
    {
      code: "QHSSE-103-C04",
      title: "4. Conditions de travail",
      summary: "Ambiances physiques, organisation du temps, charge physique et mentale.",
      segments: [
        {
          code: "QHSSE-103-C04-S01",
          title: "Les déterminants des conditions de travail",
          objective: "Identifier comment l'environnement matériel et l'organisation du travail influencent conjointement santé et sécurité.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "B",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Les conditions de travail recouvrent l'environnement physique (éclairage, température, bruit, ventilation, propreté, ergonomie des postes) mais aussi l'organisation du travail (horaires postés ou de nuit, pauses, rythme imposé, clarté des consignes, marge de manœuvre). Des conditions dégradées augmentent simultanément la fatigue, les erreurs et le risque d'accident.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Lien fatigue et sécurité",
              prompt: "Sur un chantier en climat très chaud (38 °C à l'ombre), citez deux mesures organisationnelles concrètes permettant de réduire le risque de coup de chaleur et d'erreur.",
              guidance: "Décaler les tâches les plus pénibles aux heures les plus fraîches (tôt le matin), instaurer des pauses régulières à l'ombre avec eau potable fraîche à disposition, organiser un travail en binôme pour repérer les signes précoces de malaise.",
            },
          ],
          synthesis: "Améliorer les conditions de travail agit à la fois sur le confort, la qualité du travail produit et la réduction des accidents.",
        },
      ],
    },
    {
      code: "QHSSE-103-C05",
      title: "5. Facteurs de risques professionnels",
      summary: "Comprendre les interactions entre facteurs techniques, humains et organisationnels.",
      segments: [
        {
          code: "QHSSE-103-C05-S01",
          title: "Approche multifactorielle (FHO : Facteurs Humains et Organisationnels)",
          objective: "Montrer pourquoi un événement indésirable résulte presque toujours d'une combinaison de facteurs.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Un accident n'a presque jamais une cause unique. Les facteurs techniques (machine mal protégée, outil inadapté), organisationnels (coactivité mal préparée, objectifs contradictoires, formation incomplète) et individuels (fatigue, méconnaissance d'un nouveau poste) se combinent. L'approche Facteurs Humains et Organisationnels (FHO) vise à concevoir des systèmes tolérants à l'erreur humaine plutôt que de compter sur la perfection des opérateurs.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Repérer les facteurs combinés",
              prompt: "Un nouvel employé intérimaire se blesse sur une presse qu'il utilise pour la première fois en fin de poste de nuit. Identifiez au moins un facteur technique, un facteur organisationnel et un facteur humain à vérifier.",
              guidance: "Technique : présence et fonctionnement du protecteur/barrière immatérielle. Organisationnel : accueil sécurité au poste, tutorat, vérification d'habilitation. Humain : fatigue liée au travail de nuit et absence d'expérience sur cette machine.",
            },
          ],
          synthesis: "Penser en facteurs combinés évite la recherche stérile d'un coupable unique et conduit à des mesures de prévention durables.",
        },
      ],
    },
    {
      code: "QHSSE-103-C06",
      title: "6. Responsabilités des acteurs",
      summary: "Devoirs de l'employeur, droits et devoirs des travailleurs (principes OIT C155).",
      segments: [
        {
          code: "QHSSE-103-C06-S01",
          title: "Qui est responsable de quoi en SST ?",
          objective: "Résumer les obligations générales de l'employeur et les droits et devoirs des travailleurs selon la convention OIT n° 155.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "table",
              caption: "Répartition des responsabilités (principes internationaux OIT C155)",
              headers: ["Acteur", "Obligations / Rôles essentiels"],
              rows: [
                ["Employeur", "Garantir des lieux, équipements et procédés sûrs, fournir gratuitement les EPI nécessaires, former et informer, organiser les secours et consulter les travailleurs."],
                ["Encadrement", "Mettre en œuvre les consignes au quotidien, vérifier les conditions avant démarrage, remonter les écarts, montrer l'exemple."],
                ["Travailleurs", "Prendre soin de sa sécurité et de celle des collègues, appliquer les instructions reçues, utiliser correctement les protections, signaler toute situation présentant un danger grave et imminent."],
                ["Représentants SST / CSSCT", "Relayer les remontées terrain, participer aux inspections et enquêtes d'accidents, être consultés sur les changements majeurs."],
              ],
            },
            {
              type: "callout",
              kind: "regulation",
              title: "Nuance juridique",
              text: "Les modalités exactes (seuils d'effectifs, comités SST, sanctions, droit de retrait) varient selon chaque Code du travail national. Il convient toujours de vérifier la législation du pays d'exercice.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Coût des EPI",
              prompt: "Selon les principes de la convention OIT n° 155, un employeur peut-il faire payer aux salariés leurs chaussures de sécurité obligatoires ?",
              guidance: "Non. L'article 21 de la convention OIT n° 155 pose le principe que les mesures de sécurité et d'hygiène du travail ne doivent entraîner aucune dépense pour les travailleurs.",
            },
          ],
          synthesis: "La responsabilité première incombe à l'employeur, mais la prévention ne fonctionne réellement que dans un cadre de coopération active avec les travailleurs.",
        },
      ],
    },
    {
      code: "QHSSE-103-C07",
      title: "7. Organisation de la prévention",
      summary: "Politique, plan d'action, accueil sécurité, formation, permis de travail et secours.",
      segments: [
        {
          code: "QHSSE-103-C07-S01",
          title: "Les piliers opérationnels d'une prévention organisée",
          objective: "Décrire les dispositifs de base permettant de faire vivre la SST dans une organisation.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "list",
              ordered: false,
              items: [
                "Politique SST et objectifs mesurables portés par la direction.",
                "Évaluation des risques tenue à jour et traduite en plan d'action doté de responsables et d'échéances.",
                "Accueil sécurité et formation au poste (notamment pour les nouveaux embauchés, intérimaires et sous-traitants).",
                "Maîtrise des travaux à haut risque : permis de feu, permis d'espace confiné, consignation (LOTO), plan de prévention en coactivité.",
                "Organisation des secours et préparation aux situations d'urgence (secouristes formés, exercices d'évacuation, matériel vérifié).",
              ],
            },
            {
              type: "exercise",
              title: "Exercice d'application — Travaux par point chaud",
              prompt: "Une entreprise extérieure doit meuler et souder près d'un local de stockage de cartons. Quel dispositif organisationnel spécifique est indispensable avant le début des travaux ?",
              guidance: "Un permis de feu (complétant le plan de prévention) afin de vérifier l'éloignement ou la protection des combustibles, la présence d'extincteurs adaptés et la ronde de surveillance après la fin des travaux.",
            },
          ],
          synthesis: "Une organisation solide rend la prévention prévisible et reproductible, même lors des changements d'équipes ou des interventions de sous-traitants.",
        },
      ],
    },
    {
      code: "QHSSE-103-C08",
      title: "8. Culture de sécurité",
      summary: "Passer de la conformité subie à une culture juste et apprenante.",
      segments: [
        {
          code: "QHSSE-103-C08-S01",
          title: "Culture juste, leadership visible et participation",
          objective: "Identifier les signes concrets d'une culture de sécurité mature versus une culture purement réactive.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "La culture de sécurité se mesure moins aux affiches sur les murs qu'à ce qui se passe réellement lorsque la production est sous pression. Une culture mature repose sur trois piliers : un leadership exemplaire de la direction, la participation réelle des travailleurs aux décisions qui concernent leur poste, et une « culture juste » qui distingue l'erreur honnête (source d'apprentissage) de la violation délibérée et répétée.",
            },
            {
              type: "callout",
              kind: "key_takeaway",
              title: "Indicateur révélateur",
              text: "Un nombre nul de presqu'accidents déclarés dans un site industriel de 200 personnes est rarement le signe d'un risque zéro : c'est le plus souvent le symptôme d'une sous-déclaration par crainte de sanction ou par sentiment d'inutilité.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Réagir à une remontée terrain",
              prompt: "Un opérateur signale qu'il a failli heurter un piéton dans une allée mal éclairée. Comparez l'effet sur la culture de sécurité entre une réprimande immédiate et une analyse conjointe de la circulation.",
              guidance: "Une réprimande décourage toute future remontée et laisse l'allée dangereuse intacte. Une analyse conjointe valorise l'alerte, corrige l'éclairage et la séparation piétons/engins, et renforce la confiance.",
            },
          ],
          synthesis: "La culture de sécurité se construit par la cohérence quotidienne des décisions managériales et par le traitement rapide des alertes remontées du terrain.",
        },
      ],
    },
    {
      code: "QHSSE-103-C09",
      title: "9. Introduction aux inspections",
      summary: "Préparer, conduire et suivre une inspection générale de lieu de travail.",
      segments: [
        {
          code: "QHSSE-103-C09-S01",
          title: "Méthode pratique d'inspection SST",
          objective: "Appliquer les quatre étapes d'une inspection efficace : préparation, visite terrain, rapport hiérarchisé et suivi des actions.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "list",
              ordered: true,
              items: [
                "Préparation : définir le périmètre, relire l'inspection précédente, les incidents récents et préparer une grille adaptée au secteur (sans s'y enfermer).",
                "Visite terrain : observer les locaux, équipements, produits, circulations et pratiques réelles ; dialoguer avec les opérateurs ; corriger immédiatement tout danger grave imminent.",
                "Rapport factuel : décrire les constats de façon objective (lieu, faits observés, risque associé), prioriser les actions, désigner un responsable et une échéance.",
                "Suivi : vérifier la mise en œuvre effective et l'efficacité des actions lors des visites suivantes.",
              ],
            },
            {
              type: "exercise",
              title: "Exercice d'application — Rédiger un constat factuel",
              prompt: "Reformulez de façon objective et exploitable ce constat vague : « L'atelier est en désordre et les ouvriers ne font pas attention. »",
              guidance: "« Allée de circulation Nord (zone soudage) : trois câbles d'alimentation traversent le passage sans passe-câble et deux palettes obstruent l'accès à l'extincteur n° 4. Risques : chute de plain-pied et retard d'intervention incendie. »",
            },
          ],
          synthesis: "Une inspection utile est factuelle, participative et systématiquement suivie jusqu'à la clôture vérifiée des actions correctives.",
        },
      ],
    },
    {
      code: "QHSSE-103-C10",
      title: "10. Étude de cas professionnelle",
      summary: "Mobiliser les fondamentaux SST sur un cas d'entreprise complet.",
      segments: [
        {
          code: "QHSSE-103-C10-S01",
          title: "Étude de cas — Diagnostic SST d'un dépôt logistique",
          objective: "Réaliser un premier diagnostic SST structuré et proposer un plan d'action priorisé.",
          bloomLevel: 4,
          estimatedMinutes: 25,
          confidenceLevel: "B",
          contentBlocks: [
            {
              type: "callout",
              kind: "field_example",
              title: "Contexte — Dépôt logistique (45 salariés)",
              text: "Un dépôt en forte croissance connaît 4 accidents avec arrêt en 6 mois (glissades, lombalgies lors de manutentions, choc léger entre un transpalette et un piéton). Aucun presqu'accident n'est enregistré, les intérimaires commencent sans accueil sécurité formel, les allées piétonnes sont effacées et aucun exercice d'évacuation n'a eu lieu depuis 2 ans.",
            },
            {
              type: "exercise",
              title: "Synthèse finale — Prioriser un plan d'action SST",
              prompt: "Proposez un plan d'action en trois horizons : 1) Actions immédiates (semaine 1) ; 2) Actions court terme (1–3 mois) ; 3) Actions structurantes (3–6 mois), en justifiant chaque choix.",
              guidance: "Immédiat : rétablir le marquage et la séparation piétons/engins, instaurer un accueil sécurité obligatoire de 30 min avant prise de poste, planifier un exercice d'évacuation. Court terme : mettre à jour l'évaluation des risques (manutention, circulation, sols), déployer un dispositif simple de remontée des presqu'accidents sans blâme. Structurant : aides mécaniques à la manutention (ergonomie), inspections mensuelles conjointes encadrement/opérateurs, revue trimestrielle des indicateurs proactifs et réactifs en direction.",
            },
          ],
          synthesis: "Combiner actions immédiates sur les risques critiques et structuration progressive de l'organisation permet de redresser durablement la performance SST.",
        },
      ],
    },
  ],
};
