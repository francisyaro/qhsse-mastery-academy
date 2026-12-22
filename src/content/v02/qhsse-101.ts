import type { ModuleSeed } from "./types";

export const QHSSE_101: ModuleSeed = {
  code: "QHSSE-101",
  title: "Introduction générale au QHSSE",
  summary:
    "Comprendre le périmètre, l'histoire, les composantes, les métiers, les parties prenantes, les référentiels majeurs et les enjeux humains, économiques et environnementaux du domaine QHSSE.",
  prerequisites: ["Aucun prérequis disciplinaire — niveau d'entrée Licence 1 interne."],
  learningObjectives: [
    {
      code: "Q101-O1",
      bloomLevel: 2,
      text: "Définir chacune des cinq dimensions du QHSSE et expliquer leurs interactions opérationnelles.",
    },
    {
      code: "Q101-O2",
      bloomLevel: 2,
      text: "Situer les grandes étapes historiques de la prévention et l'évolution vers les systèmes de management.",
    },
    {
      code: "Q101-O3",
      bloomLevel: 3,
      text: "Cartographier les parties prenantes et distinguer les responsabilités de l'employeur, de l'encadrement et du préventeur.",
    },
    {
      code: "Q101-O4",
      bloomLevel: 3,
      text: "Différencier une exigence réglementaire obligatoire d'une norme volontaire et d'une bonne pratique professionnelle.",
    },
  ],
  expectedCompetencies: [
    {
      code: "COMP-Q101-1",
      label: "Maîtriser le vocabulaire fondamental et le périmètre QHSSE",
      nature: "knowledge",
    },
    {
      code: "COMP-Q101-2",
      label: "Analyser une situation organisationnelle simple sous l'angle des enjeux QHSSE",
      nature: "simulated_skill",
    },
  ],
  estimatedHours: 14,
  confidenceLevel: "A",
  referenceCodes: ["ILO-C155", "ILO-C187", "ILO-OSH-2001", "ISO-9001-2015", "ISO-14001-2015", "ISO-45001-2018", "INRS-PGP"],
  resources: [
    {
      title: "Principes directeurs ILO-OSH 2001",
      resourceType: "guide",
      issuer: "OIT / ILO",
      url: "https://www.ilo.org/publications/guidelines-occupational-safety-and-health-management-systems-ilo-osh-2001",
      description: "Cadre international de référence pour structurer un système de gestion de la SST.",
      licenseNote: "Publication institutionnelle OIT consultable en ligne.",
    },
    {
      title: "ISO 45001:2018 — Page officielle de présentation",
      resourceType: "norme_ref",
      issuer: "ISO",
      url: "https://www.iso.org/fr/standard/63787.html",
      description: "Notice officielle de la norme internationale de management de la SST.",
      licenseNote: "Norme payante et protégée ; seule la notice est publique.",
    },
  ],
  chapters: [
    {
      code: "QHSSE-101-C01",
      title: "1. Définition et périmètre du QHSSE",
      summary: "Clarifier l'acronyme QHSSE, ses variantes (QHSE, HSE, QSE) et sa logique systémique.",
      segments: [
        {
          code: "QHSSE-101-C01-S01",
          title: "Qu'est-ce que le QHSSE ?",
          objective: "Distinguer les cinq composantes du QHSSE et expliquer pourquoi elles sont pilotées de façon cohérente.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "L'acronyme QHSSE désigne cinq disciplines complémentaires au service de la maîtrise des activités humaines et industrielles : la Qualité (Q), l'Hygiène (H), la Santé (S), la Sécurité (S) et l'Environnement (E). Selon les secteurs et les pays, on rencontre des appellations voisines — HSE (Health, Safety & Environment) dans les hydrocarbures et les mines, QHSE dans l'agroalimentaire, ou QSE lorsque l'hygiène est intégrée à la santé au travail.",
            },
            {
              type: "table",
              caption: "Vue d'ensemble des cinq dimensions du QHSSE",
              headers: ["Dimension", "Objet principal", "Question directrice"],
              rows: [
                ["Qualité (Q)", "Conformité des produits, services et processus", "Satisfaisons-nous de façon fiable les exigences clients et réglementaires ?"],
                ["Hygiène (H)", "Salubrité des milieux, hygiène industrielle et alimentaire", "Maîtrisons-nous les agents chimiques, biologiques et physiques du milieu ?"],
                ["Santé (S)", "Préservation de l'intégrité physique et mentale des travailleurs", "Le travail protège-t-il durablement la santé sans générer de pathologie ?"],
                ["Sécurité (S)", "Prévention des accidents et événements soudains", "Évitons-nous les blessures, incendies, explosions et défaillances critiques ?"],
                ["Environnement (E)", "Maîtrise des impacts sur l'eau, l'air, les sols et le climat", "Limitons-nous les pollutions, déchets et consommations de ressources ?"],
              ],
            },
            {
              type: "callout",
              kind: "field_example",
              title: "Exemple terrain — Atelier de peinture industrielle",
              text: "Une fuite de solvant dans une cabine de peinture illustre l'interdépendance du QHSSE : elle dégrade la finition de la pièce (Qualité), expose les opérateurs par inhalation (Hygiène/Santé), crée un risque d'atmosphère explosive (Sécurité) et provoque des émissions de composés organiques volatils (Environnement). Traiter le problème à la source agit simultanément sur les cinq dimensions.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Identifier les dimensions mobilisées",
              prompt: "Dans une unité de conditionnement d'eau minérale, un convoyeur mal entretenu fuit de l'huile hydraulique sur le sol. Identifiez au moins trois dimensions du QHSSE concernées et justifiez chacune en une phrase.",
              guidance: "Qualité/Hygiène : risque de contamination du produit ou des emballages. Sécurité : risque de glissade et de chute de plain-pied pour les opérateurs. Environnement : risque de rejet d'huile usagée vers le réseau d'eaux pluviales si la fuite n'est pas confinée.",
            },
          ],
          synthesis: "Le QHSSE n'est pas une juxtaposition de règles administratives : c'est une démarche intégrée visant la fiabilité des opérations, la protection des personnes et la préservation des milieux naturels.",
        },
      ],
    },
    {
      code: "QHSSE-101-C02",
      title: "2. Histoire de la prévention",
      summary: "De l'approche réparatrice après accident à la culture de prévention intégrée.",
      segments: [
        {
          code: "QHSSE-101-C02-S01",
          title: "Des premiers textes protecteurs aux systèmes de management",
          objective: "Expliquer l'évolution historique entre réparation, prévention technique, facteur humain et management systémique.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "L'histoire de la santé et de la sécurité au travail montre un passage progressif d'une logique fataliste (l'accident considéré comme inévitable) à une logique de réparation, puis de prévention organisée. Au XIXe siècle, l'industrialisation rapide a multiplié les accidents graves dans les mines, les manufactures et les chemins de fer, conduisant progressivement les États à encadrer le travail des enfants, la durée du travail et l'indemnisation des accidents du travail.",
            },
            {
              type: "list",
              ordered: true,
              items: [
                "Phase technique (première moitié du XXe siècle) : priorité à la protection mécanique des machines, aux normes électriques et aux premiers équipements de protection.",
                "Phase internationale et normative (création de l'OIT en 1919, conventions C155 en 1981 et C187 en 2006) : reconnaissance de la SST comme droit fondamental au travail (renforcée en 2022 par l'OIT).",
                "Phase systémique et organisationnelle (fin XXe – XXIe siècle) : prise en compte de l'organisation, du management (ILO-OSH 2001, ISO 45001:2018) et de la culture de sécurité après de grandes catastrophes industrielles (Seveso 1976, Bhopal 1984).",
              ],
            },
            {
              type: "callout",
              kind: "key_takeaway",
              title: "À retenir",
              text: "Les progrès durables en sécurité ne reposent jamais sur un seul levier : la technique, l'organisation et les comportements humains doivent évoluer ensemble.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Lire un accident avec recul historique",
              prompt: "Pourquoi se limiter à sanctionner un opérateur après une erreur humaine constitue-t-il une approche insuffisante au regard de l'évolution moderne de la prévention ?",
              guidance: "Parce que l'erreur humaine est souvent le symptôme final de défaillances techniques ou organisationnelles en amont (conception du poste, pression de production, formation insuffisante, procédures inadaptées). Une démarche systémique corrige ces causes profondes.",
            },
          ],
          synthesis: "La prévention moderne combine conception sûre des installations, organisation rigoureuse du travail et participation active des travailleurs.",
        },
      ],
    },
    {
      code: "QHSSE-101-C03",
      title: "3. Les différentes composantes du QHSSE",
      summary: "Approfondir le rôle propre de chaque pilier et leurs arbitrages.",
      segments: [
        {
          code: "QHSSE-101-C03-S01",
          title: "Synergies et tensions entre Qualité, Hygiène, SST et Environnement",
          objective: "Expliquer comment arbitrer une décision opérationnelle ayant des effets multiples sur les piliers QHSSE.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "B",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Si les cinq composantes du QHSSE partagent des outils communs (cycle PDCA — Planifier, Déployer, Contrôler, Agir —, analyse des causes, audits, indicateurs), elles peuvent ponctuellement entrer en tension. Par exemple, un produit nettoyant moins toxique pour l'environnement peut demander un temps de contact plus long, ce qui affecte la cadence de production.",
            },
            {
              type: "callout",
              kind: "warning",
              title: "Principe d'arbitrage non négociable",
              text: "La recherche de productivité ou de conformité esthétique ne doit jamais primer sur l'intégrité physique et la santé des travailleurs. Un produit « conforme » fabriqué au prix d'un accident grave révèle une défaillance majeure du management.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Arbitrage en maintenance",
              prompt: "Un responsable de production demande de shunter temporairement un capteur de porte sur une machine afin de respecter un délai de livraison client. Quelle position doit adopter le préventeur QHSSE ?",
              guidance: "Refuser le shuntage (qui supprime une barrière de sécurité critique et expose à un risque mécanique grave), alerter la direction, analyser la cause réelle de la panne du capteur et planifier une remise en conformité sécurisée.",
            },
          ],
          synthesis: "Les piliers du QHSSE se renforcent mutuellement grâce à une méthodologie commune, mais la protection de la vie et de la santé demeure la priorité absolue.",
        },
      ],
    },
    {
      code: "QHSSE-101-C04",
      title: "4. Les métiers et responsabilités",
      summary: "Technicien, animateur, chargé, responsable, auditeur, consultant : rôles et limites.",
      segments: [
        {
          code: "QHSSE-101-C04-S01",
          title: "Panorama des fonctions QHSSE et responsabilité de l'employeur",
          objective: "Distinguer le rôle de conseil et d'animation du préventeur de la responsabilité juridique de l'employeur.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Les métiers QHSSE couvrent un continuum allant du terrain à la stratégie : technicien/animateur QHSSE (inspections, causeries, suivi des EPI et permis), chargé QHSSE (évaluation des risques, suivi documentaire, audits internes), responsable/manager QHSSE (pilotage de la politique et du budget, gestion de crise, relation avec la direction) et auditeur ou consultant spécialisé.",
            },
            {
              type: "callout",
              kind: "regulation",
              title: "Distinction essentielle — Conseil vs responsabilité",
              text: "Selon les principes internationaux (OIT C155) et la plupart des droits nationaux du travail, l'employeur demeure responsable de la santé et de la sécurité des travailleurs. Le professionnel QHSSE conseille, alerte, outille et contrôle, mais ne se substitue pas à la ligne hiérarchique opérationnelle (sauf délégation de pouvoirs explicite dotée de l'autorité, des compétences et des moyens nécessaires).",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Clarifier un périmètre de mission",
              prompt: "Lors d'une réunion, un chef d'atelier déclare : « La sécurité, c'est le travail du service HSE, moi je gère la production. » Formulez trois arguments factuels pour corriger cette vision.",
              guidance: "1) Le chef d'atelier organise le travail quotidien et détient l'autorité directe sur les opérations. 2) La sécurité fait partie intégrante de la maîtrise opérationnelle d'un poste. 3) Le service HSE apporte une expertise méthodologique et un appui, mais ne peut pas surveiller en permanence chaque tâche.",
            },
          ],
          synthesis: "Le professionnel QHSSE est un catalyseur et un garant méthodologique ; la prévention réussit lorsqu'elle est portée par l'ensemble de la ligne managériale et par les opérateurs.",
        },
      ],
    },
    {
      code: "QHSSE-101-C05",
      title: "5. Les parties prenantes",
      summary: "Acteurs internes et externes influençant la démarche QHSSE.",
      segments: [
        {
          code: "QHSSE-101-C05-S01",
          title: "Cartographier les parties intéressées internes et externes",
          objective: "Identifier les parties prenantes d'une organisation et leurs attentes vis-à-vis du QHSSE.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Une organisation n'évolue jamais en vase clos. Les systèmes de management modernes (ISO 9001, 14001, 45001) mettent l'accent sur la compréhension des besoins et attentes des parties intéressées pertinentes : acteurs internes (direction, travailleurs, représentants du personnel, services de santé au travail) et externes (inspection du travail, autorités environnementales, clients, sous-traitants, riverains, assureurs, organismes de secours).",
            },
            {
              type: "table",
              caption: "Exemples de parties prenantes et attentes QHSSE",
              headers: ["Partie prenante", "Catégorie", "Attente principale"],
              rows: [
                ["Travailleurs", "Interne", "Conditions de travail sûres, écoute, formation, droit de retrait face à un danger grave"],
                ["Direction générale", "Interne", "Conformité réglementaire, maîtrise des risques majeurs, continuité d'activité"],
                ["Inspection du travail", "Externe", "Respect du droit du travail et des mesures de prévention"],
                ["Sous-traitants", "Externe", "Coordination claire des risques liés à la coactivité (plan de prévention)"],
                ["Riverains et collectivités", "Externe", "Absence de nuisances, transparence sur les risques industriels et environnementaux"],
              ],
            },
            {
              type: "exercise",
              title: "Exercice d'application — Cartographie sur un chantier BTP",
              prompt: "Sur un chantier de construction urbain, citez deux parties prenantes internes et trois parties prenantes externes dont les attentes doivent être intégrées avant le démarrage des travaux.",
              guidance: "Internes : ouvriers/chefs de chantier, direction travaux. Externes : riverains (bruit, poussières, accès), municipalité/voirie, entreprises sous-traitantes intervenant en coactivité.",
            },
          ],
          synthesis: "Identifier tôt les parties prenantes et dialoguer avec elles prévient les conflits, améliore l'acceptabilité des projets et renforce la prévention.",
        },
      ],
    },
    {
      code: "QHSSE-101-C06",
      title: "6. Les principaux référentiels",
      summary: "Hiérarchie entre loi, normes volontaires ISO et guides professionnels.",
      segments: [
        {
          code: "QHSSE-101-C06-S01",
          title: "Réglementation, normes ISO et bonnes pratiques : ne pas confondre",
          objective: "Classer un texte de référence selon son caractère obligatoire ou volontaire et expliquer le rôle des normes ISO 9001, 14001 et 45001.",
          bloomLevel: 2,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Une erreur fréquente chez les débutants consiste à confondre une exigence légale et une norme volontaire. La réglementation (lois, décrets, arrêtés, codes du travail et de l'environnement) s'impose de plein droit dans un pays donné. À l'inverse, une norme ISO est en principe d'application volontaire, sauf lorsqu'un texte réglementaire la rend explicitement obligatoire ou qu'un client l'impose par contrat.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                "ISO 9001:2015 : exigences pour un système de management de la qualité (orientation client, approche processus, amélioration continue).",
                "ISO 14001:2015 : exigences pour un système de management environnemental (aspects/impacts, conformité, cycle de vie).",
                "ISO 45001:2018 : exigences pour un système de management de la SST (leadership, participation des travailleurs, maîtrise des risques).",
                "ILO-OSH 2001 : principes directeurs de l'OIT, librement accessibles, utilisés comme référence internationale de management SST.",
              ],
            },
            {
              type: "callout",
              kind: "regulation",
              title: "Rappel de rigueur documentaire",
              text: "Les normes ISO sont protégées par le droit d'auteur. Dans un cadre professionnel, l'organisation doit acquérir les éditions officielles en vigueur pour vérifier ses exigences détaillées ; la réglementation nationale applicable prime toujours sur une norme volontaire.",
            },
            {
              type: "exercise",
              title: "Exercice d'application — Qualifier trois documents",
              prompt: "Classez chacun des documents suivants en « obligation réglementaire », « norme volontaire » ou « guide de bonnes pratiques » : a) Code du travail national ; b) ISO 45001:2018 ; c) Fiche pratique INRS sur la manutention manuelle.",
              guidance: "a) Obligation réglementaire ; b) Norme volontaire (sauf exigence contractuelle) ; c) Guide de bonnes pratiques (recommandation technique non contraignante en soi, mais précieuse pour prouver la diligence).",
            },
          ],
          synthesis: "La conformité réglementaire constitue le socle minimal obligatoire ; les normes volontaires et guides techniques aident à structurer un niveau de maîtrise supérieur.",
        },
      ],
    },
    {
      code: "QHSSE-101-C07",
      title: "7. Enjeux humains, économiques et environnementaux",
      summary: "Comprendre les coûts visibles et cachés de la non-prévention.",
      segments: [
        {
          code: "QHSSE-101-C07-S01",
          title: "Pourquoi investir dans la prévention : l'argumentation factuelle",
          objective: "Distinguer les coûts directs et indirects d'un accident du travail ou d'un incident environnemental.",
          bloomLevel: 3,
          estimatedMinutes: 15,
          confidenceLevel: "A",
          contentBlocks: [
            {
              type: "paragraph",
              text: "La prévention repose d'abord sur un impératif éthique et humain : préserver la vie, la santé et la dignité des personnes. Elle présente également des enjeux économiques et juridiques majeurs. L'image classique de l'iceberg rappelle que les coûts directement assurés (frais médicaux, indemnités) ne représentent qu'une fraction du coût réel d'un accident.",
            },
            {
              type: "list",
              ordered: false,
              items: [
                "Coûts directs : soins, indemnités journalières, hausse des cotisations ou primes d'assurance, réparations matérielles immédiates, amendes.",
                "Coûts indirects (souvent sous-estimés) : arrêt de production, temps consacré à l'enquête, remplacement et formation d'un intérimaire, retards de livraison, perte de clients, dégradation du climat social et de la réputation.",
                "Enjeux environnementaux : dépollution de sols ou de nappes phréatiques, perte de licence sociale d'opérer, sanctions administratives.",
              ],
            },
            {
              type: "exercise",
              title: "Exercice d'application — Préparer un argumentaire direction",
              prompt: "Un accident de chariot élévateur endommage un rayonnage et immobilise un entrepôt pendant 6 heures. Listez deux coûts directs et trois coûts indirects à présenter lors du retour d'expérience.",
              guidance: "Directs : réparation du chariot/rayonnage, prise en charge médicale du blessé. Indirects : 6 h d'arrêt logistique, pénalités de retard client, temps d'enquête de l'encadrement et perte temporaire de produit stocké.",
            },
          ],
          synthesis: "La prévention n'est pas un centre de coûts improductif : c'est un investissement qui protège les personnes et sécurise la performance durable de l'organisation.",
        },
      ],
    },
    {
      code: "QHSSE-101-C08",
      title: "8. Introduction aux situations professionnelles",
      summary: "Observer une situation réelle de travail avec une grille de lecture QHSSE.",
      segments: [
        {
          code: "QHSSE-101-C08-S01",
          title: "Méthode d'observation d'une situation de travail",
          objective: "Appliquer une grille structurée (activité, milieu, équipements, produits, organisation) pour décrire une situation professionnelle.",
          bloomLevel: 3,
          estimatedMinutes: 20,
          confidenceLevel: "B",
          contentBlocks: [
            {
              type: "paragraph",
              text: "Sur le terrain, le préventeur distingue toujours le « travail prescrit » (ce que prévoient les procédures) du « travail réel » (ce que les opérateurs font effectivement pour surmonter les aléas quotidiens). Observer sans juger et dialoguer avec les personnes qui réalisent la tâche constitue la base de toute analyse QHSSE fiable.",
            },
            {
              type: "callout",
              kind: "field_example",
              title: "Étude de situation — Dépotage de carburant sur un site isolé",
              text: "Un chauffeur livre du gasoil dans une cuve de groupe électrogène. En observant la situation réelle, on note : l'absence de bac de rétention sous le raccord flexible (Environnement), la proximité d'un tableau électrique non protégé (Sécurité incendie/explosion), l'absence de gants résistants aux hydrocarbures (Santé) et aucun bon de contrôle de qualité du lot (Qualité).",
            },
            {
              type: "exercise",
              title: "Exercice de synthèse — Grille d'observation",
              prompt: "À partir de l'exemple du dépotage de carburant ci-dessus, proposez une action corrective prioritaire pour chaque dimension : Sécurité, Santé et Environnement.",
              guidance: "Sécurité : éloigner ou isoler les sources d'ignition, mise à la terre du camion-citerne et extincteur adapté à portée. Santé : fournir et faire porter des gants nitrile/néoprène et lunettes anti-projections. Environnement : installer une aire étanche ou un bac de rétention mobile et un kit absorbant hydrocarbures.",
            },
          ],
          synthesis: "Observer le travail réel en dialoguant avec les opérateurs permet de détecter les écarts concrets bien avant qu'un incident ne survienne.",
        },
      ],
    },
  ],
};
