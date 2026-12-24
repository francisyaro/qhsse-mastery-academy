export interface SimulationSeed {
  code: string;
  category: "inspection" | "hygiene_lab" | "audit" | "crisis" | "virtual_company";
  title: string;
  roleLevel: string;
  difficulty: 1 | 2 | 3;
  description: string;
  briefingData: Record<string, string>;
  scenarios: {
    stepOrder: number;
    prompt: string;
    dataSheet: Record<string, string>;
    options: { id: string; label: string }[];
    bestOptionId: string;
    rationale: string;
  }[];
}

export const V30_SIMULATIONS: SimulationSeed[] = [
  {
    code: "SIM-CHANTIER-01",
    category: "inspection",
    title: "Inspection virtuelle d'un chantier BTP",
    roleLevel: "Technicien QHSSE",
    difficulty: 2,
    description:
      "Conduisez l'inspection sécurité d'un chantier de gros œuvre fictif (coactivité grue/piétons, échafaudage à 7 m, tranchée non blindée).",
    briefingData: {
      Site: "Chantier immeuble R+4 (fictif)",
      Effectif: "32 ouvriers + 2 sous-traitants",
      Météo: "37 °C, vent modéré",
    },
    scenarios: [
      {
        stepOrder: 1,
        prompt: "Vous observez deux ouvriers travaillant au fond d'une tranchée de 2,1 m de profondeur aux parois verticales non blindées. Quelle est votre décision immédiate ?",
        dataSheet: { Profondeur: "2,1 m", Sol: "Sablo-argileux fissuré", Blindage: "Absent" },
        options: [
          { id: "a", label: "Faire évacuer immédiatement la tranchée (danger grave et imminent d'ensevelissement) et exiger un blindage avant reprise" },
          { id: "b", label: "Noter l'écart pour la réunion de la semaine prochaine" },
          { id: "c", label: "Demander simplement aux ouvriers de porter un casque" },
        ],
        bestOptionId: "a",
        rationale: "Un éboulement de tranchée > 1,3 m est immédiatement mortel : arrêt immédiat, mise en sécurité et blindage obligatoire.",
      },
      {
        stepOrder: 2,
        prompt: "Un échafaudage à 7 m n'a pas de garde-corps latéral sur une travée où un maçon pose des parpaings. Quelle mesure respecte la hiérarchie NIOSH ?",
        dataSheet: { Hauteur: "7 m", Protection_collective: "Manquante sur travée Nord" },
        options: [
          { id: "a", label: "Interdire l'accès à la travée tant que les garde-corps complets (lisse, sous-lisse, plinthe) ne sont pas remontés et réceptionnés" },
          { id: "b", label: "Laisser finir le mur en demandant de faire attention" },
          { id: "c", label: "Mettre un cône de signalisation au sol uniquement" },
        ],
        bestOptionId: "a",
        rationale: "La protection collective (garde-corps complet) prime sur tout travail en bord de vide.",
      },
    ],
  },
  {
    code: "SIM-HYGIENE-01",
    category: "hygiene_lab",
    title: "Laboratoire d'hygiène : Bruit industriel & Exposition chimique",
    roleLevel: "Technicien / Chargé QHSSE",
    difficulty: 2,
    description:
      "Interprétez des mesurages simulés de sonométrie et de prélèvements solvants pour prescrire un plan d'action techniquement fondé.",
    briefingData: {
      Unité: "Atelier chaudronnerie & dégraissage (données simulées)",
      Poste: "8 heures / jour",
    },
    scenarios: [
      {
        stepOrder: 1,
        prompt: "La sonométrie indique Lex,8h = 89 dB(A) près d'une meuleuse et d'un compresseur. Quelle combinaison d'actions est prioritaire ?",
        dataSheet: { Niveau_mesure: "89 dB(A) sur 8 h", Seuil_action: "85 dB(A)" },
        options: [
          { id: "a", label: "Encoffrer/déporter le compresseur (réduction à la source) + signaler la zone et imposer des protecteurs auditifs adaptés + suivi audiométrique" },
          { id: "b", label: "Uniquement distribuer des bouchons d'oreilles sans réduire le bruit" },
          { id: "c", label: "Aucune action requise sous 100 dB(A)" },
        ],
        bestOptionId: "a",
        rationale: "Au-delà de 85 dB(A), un programme de réduction technique à la source s'impose en complément des EPI auditifs et de la surveillance médicale.",
      },
      {
        stepOrder: 2,
        prompt: "Le prélèvement solvant donne C = 120 mg/m³ pour une VLEP-8h de 100 mg/m³ (I = 1,2). Quelle mesure d'hygiène industrielle appliquez-vous d'abord ?",
        dataSheet: { Concentration: "120 mg/m³", VLEP_8h: "100 mg/m³", Indice: "1,2 (dépassement)" },
        options: [
          { id: "a", label: "Étudier la substitution du solvant et installer un captage localisé à la source, avec APR en mesure transitoire immédiate" },
          { id: "b", label: "Ouvrir une fenêtre à 15 mètres et attendre l'année prochaine" },
          { id: "c", label: "Considérer que 1,2 est proche de 1 donc acceptable" },
        ],
        bestOptionId: "a",
        rationale: "Tout dépassement de VLEP (I > 1) exige une action immédiate (transitoire + substitution/captage à la source) suivie d'un contrôle de vérification.",
      },
    ],
  },
  {
    code: "SIM-AUDIT-01",
    category: "audit",
    title: "Simulation d'audit interne ISO 45001 (FTIE)",
    roleLevel: "Chargé / Manager QHSSE",
    difficulty: 3,
    description:
      "Conduisez deux séquences clés d'un audit interne dans l'entreprise virtuelle FasoTech Industrie & Énergie (FTIE).",
    briefingData: {
      Entreprise: "FasoTech Industrie & Énergie (FTIE — fictive)",
      Référentiel: "ISO 45001:2018 (principes)",
    },
    scenarios: [
      {
        stepOrder: 1,
        prompt: "En entretien, le responsable maintenance affirme que tous les techniciens sont habilités LOTO, mais aucun registre de formation ni cadenas individuel n'existe en atelier. Comment qualifiez-vous le constat ?",
        dataSheet: { Clause: "7.2 Compétences & 8.1 Maîtrise opérationnelle", Preuve: "Absence totale de registre et de cadenas" },
        options: [
          { id: "a", label: "Non-conformité majeure fondée sur des preuves objectives (absence systémique de preuve de compétence et de moyen critique)" },
          { id: "b", label: "Conforme puisque le responsable a donné sa parole" },
          { id: "c", label: "Simple remarque informelle sans traçabilité" },
        ],
        bestOptionId: "a",
        rationale: "En audit, seule une preuve objective vérifiable compte ; l'absence systémique de maîtrise d'un risque mortel (LOTO) est une NC majeure.",
      },
      {
        stepOrder: 2,
        prompt: "En réunion de clôture d'audit, le directeur technique demande de retirer la non-conformité LOTO car « il n'y a jamais eu d'accident ici ». Quelle est la posture professionnelle conforme à ISO 19011 ?",
        dataSheet: { Principe: "Intégrité, impartialité et approche fondée sur des preuves" },
        options: [
          { id: "a", label: "Maintenir le constat factuel en expliquant le risque critique et convenir d'un délai de plan d'action correctif documenté" },
          { id: "b", label: "Supprimer la non-conformité pour éviter toute tension relationnelle" },
          { id: "c", label: "Modifier le rapport sans en informer la direction générale" },
        ],
        bestOptionId: "a",
        rationale: "L'auditeur reste indépendant et factuel : l'absence d'accident passé ne prouve jamais l'absence de danger majeur.",
      },
    ],
  },
  {
    code: "SIM-CRISE-01",
    category: "crisis",
    title: "Gestion d'une crise industrielle — Fuite d'ammoniac en centrale",
    roleLevel: "Manager / Expert QHSSE",
    difficulty: 3,
    description:
      "Pilotez la cellule de crise d'une centrale thermique fictive confrontée à une fuite toxique sous vent portant vers une zone habitée.",
    briefingData: {
      Site: "Centrale Énergie FTIE (fictive)",
      Produit: "Ammoniac (gaz toxique irritant)",
      Vent: "Nord-Est vers quartier résidentiel à 400 m",
    },
    scenarios: [
      {
        stepOrder: 1,
        prompt: "L'alarme détection gaz NH3 se déclenche à 14h05. Quelle séquence de décisions prenez-vous dans les 5 premières minutes ?",
        dataSheet: { Alarme: "NH3 > seuil haut", Point_rassemblement_Est: "Sous le vent", Point_rassemblement_Ouest: "Au vent" },
        options: [
          { id: "a", label: "Évacuer le personnel vers le point de rassemblement AU VENT (Ouest), déclencher les secours publics et alerter les autorités locales" },
          { id: "b", label: "Envoyer le personnel vers le point Est (sous le vent) et tenter de réparer sans ARI" },
          { id: "c", label: "Attendre 30 minutes pour voir si le nuage se dissipe avant d'appeler les secours" },
        ],
        bestOptionId: "a",
        rationale: "En fuite toxique, on évacue toujours perpendiculairement ou au vent (jamais sous le vent), on alerte immédiatement les secours et on n'intervient jamais sans ARI.",
      },
      {
        stepOrder: 2,
        prompt: "À 14h25, un journaliste local appelle et affirme qu'une erreur humaine est à l'origine de la fuite. Comment la cellule de crise doit-elle communiquer ?",
        dataSheet: { Statut_enquete: "Non démarrée (secours en cours)", Main_courante: "Active" },
        options: [
          { id: "a", label: "Communiquer uniquement les faits vérifiés, les consignes de sécurité pour les riverains et préciser qu'une enquête établira les causes" },
          { id: "b", label: "Désigner publiquement un opérateur responsable avant toute enquête" },
          { id: "c", label: "Nier l'existence de la fuite malgré l'intervention des pompiers" },
        ],
        bestOptionId: "a",
        rationale: "La communication de crise doit être factuelle, transparente, orientée vers la protection des personnes et sans spéculation sur les causes.",
      },
    ],
  },
];
