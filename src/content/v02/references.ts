export interface ReferenceSeed {
  code: string;
  title: string;
  issuer: string;
  url: string;
  published_year: string;
  document_version: string;
  license_note: string;
  confidence_level: "A" | "B" | "C";
}

export interface GlossarySeed {
  term: string;
  english_term: string;
  definition: string;
  domain: string;
  source_code?: string;
}

export const V02_REFERENCES: ReferenceSeed[] = [
  {
    code: "ILO-C155",
    title: "Convention (n° 155) sur la sécurité et la santé des travailleurs",
    issuer: "Organisation internationale du Travail (OIT / ILO)",
    url: "https://normlex.ilo.org/dyn/normlex/fr/f?p=NORMLEXPUB:12100:0::NO::P12100_ILO_CODE:C155",
    published_year: "1981",
    document_version: "Convention fondamentale OIT (2022)",
    license_note: "Instrument international public — citation et résumé autorisés avec attribution.",
    confidence_level: "A",
  },
  {
    code: "ILO-C187",
    title: "Convention (n° 187) sur le cadre promotionnel pour la sécurité et la santé au travail",
    issuer: "Organisation internationale du Travail (OIT / ILO)",
    url: "https://normlex.ilo.org/dyn/normlex/fr/f?p=NORMLEXPUB:12100:0::NO::P12100_ILO_CODE:C187",
    published_year: "2006",
    document_version: "Convention fondamentale OIT (2022)",
    license_note: "Instrument international public — citation et résumé autorisés avec attribution.",
    confidence_level: "A",
  },
  {
    code: "ILO-OSH-2001",
    title: "Principes directeurs concernant les systèmes de gestion de la sécurité et de la santé au travail (ILO-OSH 2001)",
    issuer: "Organisation internationale du Travail (OIT / ILO)",
    url: "https://www.ilo.org/publications/guidelines-occupational-safety-and-health-management-systems-ilo-osh-2001",
    published_year: "2001",
    document_version: "Édition 2001",
    license_note: "Publication OIT consultable librement — résumée sans reproduction intégrale.",
    confidence_level: "A",
  },
  {
    code: "NIOSH-HOC",
    title: "Hierarchy of Controls (Hiérarchie des mesures de maîtrise des risques)",
    issuer: "National Institute for Occupational Safety and Health (CDC / NIOSH)",
    url: "https://www.cdc.gov/niosh/hierarchy-of-controls/about/index.html",
    published_year: "2024",
    document_version: "Mise à jour 2024",
    license_note: "Domaine public (agence fédérale américaine), attribution recommandée.",
    confidence_level: "A",
  },
  {
    code: "INRS-PGP",
    title: "Démarche de prévention et principes généraux de prévention",
    issuer: "Institut national de recherche et de sécurité (INRS)",
    url: "https://www.inrs.fr/demarche/principes-generaux/introduction.html",
    published_year: "2024",
    document_version: "Dossier web INRS",
    license_note: "Droits réservés INRS — cité comme référence, contenu pédagogique entièrement original.",
    confidence_level: "A",
  },
  {
    code: "EU-OSHA-RA",
    title: "Évaluation des risques professionnels (OSHwiki & guides)",
    issuer: "Agence européenne pour la sécurité et la santé au travail (EU-OSHA)",
    url: "https://osha.europa.eu/fr/themes/risk-assessment",
    published_year: "2024",
    document_version: "Portail thématique",
    license_note: "Réutilisation autorisée avec mention de la source (EU-OSHA).",
    confidence_level: "A",
  },
  {
    code: "WHO-OSH",
    title: "Occupational health — Santé au travail et milieux de travail sains",
    issuer: "Organisation mondiale de la Santé (OMS / WHO)",
    url: "https://www.who.int/health-topics/occupational-health",
    published_year: "2024",
    document_version: "Portail thématique OMS",
    license_note: "Publication OMS — citation avec attribution.",
    confidence_level: "A",
  },
  {
    code: "ISO-9001-2015",
    title: "ISO 9001:2015 — Systèmes de management de la qualité — Exigences (référence bibliographique)",
    issuer: "Organisation internationale de normalisation (ISO)",
    url: "https://www.iso.org/fr/standard/62085.html",
    published_year: "2015",
    document_version: "ISO 9001:2015",
    license_note: "Norme protégée par droit d'auteur : uniquement citée et présentée dans ses grands principes, sans reproduction de texte normatif.",
    confidence_level: "A",
  },
  {
    code: "ISO-14001-2015",
    title: "ISO 14001:2015 — Systèmes de management environnemental — Exigences (référence bibliographique)",
    issuer: "Organisation internationale de normalisation (ISO)",
    url: "https://www.iso.org/fr/standard/60857.html",
    published_year: "2015",
    document_version: "ISO 14001:2015",
    license_note: "Norme protégée par droit d'auteur : uniquement citée, sans reproduction de texte normatif.",
    confidence_level: "A",
  },
  {
    code: "ISO-45001-2018",
    title: "ISO 45001:2018 — Systèmes de management de la santé et de la sécurité au travail — Exigences (référence bibliographique)",
    issuer: "Organisation internationale de normalisation (ISO)",
    url: "https://www.iso.org/fr/standard/63787.html",
    published_year: "2018",
    document_version: "ISO 45001:2018",
    license_note: "Norme protégée par droit d'auteur : uniquement citée, sans reproduction de texte normatif.",
    confidence_level: "A",
  },
];

export const V02_GLOSSARY: GlossarySeed[] = [
  {
    term: "Danger (phénomène dangereux)",
    english_term: "Hazard",
    definition: "Source, situation ou acte présentant un potentiel de dommage en termes de lésion, d'atteinte à la santé, de dégât matériel ou d'impact environnemental.",
    domain: "Risques & Prévention",
    source_code: "ISO-45001-2018",
  },
  {
    term: "Risque professionnel",
    english_term: "Occupational risk",
    definition: "Combinaison de la probabilité d'occurrence d'un événement ou d'une exposition dangereux et de la gravité des lésions ou atteintes à la santé pouvant en résulter.",
    domain: "Risques & Prévention",
    source_code: "EU-OSHA-RA",
  },
  {
    term: "Exposition",
    english_term: "Exposure",
    definition: "Situation dans laquelle un travailleur ou un milieu récepteur se trouve en contact (par inhalation, ingestion, contact cutané, proximité physique ou énergétique) avec un danger.",
    domain: "Hygiène & Prévention",
    source_code: "INRS-PGP",
  },
  {
    term: "Hiérarchie des mesures de maîtrise",
    english_term: "Hierarchy of controls",
    definition: "Classement des actions de prévention par ordre décroissant d'efficacité : élimination, substitution, mesures techniques (ingénierie), mesures organisationnelles et équipements de protection individuelle (EPI).",
    domain: "Risques & Prévention",
    source_code: "NIOSH-HOC",
  },
  {
    term: "Accident du travail (AT)",
    english_term: "Occupational accident",
    definition: "Événement soudain, imprévu ou non intentionnel survenu par le fait ou à l'occasion du travail, entraînant une lésion physique ou psychologique.",
    domain: "Santé & Sécurité",
    source_code: "ILO-C155",
  },
  {
    term: "Maladie professionnelle (MP)",
    english_term: "Occupational disease",
    definition: "Altération de la santé résultant d'une exposition plus ou moins prolongée à un risque (chimique, physique, biologique ou biomécanique) dans l'exercice habituel d'une profession.",
    domain: "Santé & Sécurité",
    source_code: "WHO-OSH",
  },
  {
    term: "Presqu'accident (incident)",
    english_term: "Near miss",
    definition: "Événement indésirable survenu au travail qui n'a entraîné ni lésion ni dommage, mais qui aurait pu en provoquer dans des circonstances légèrement différentes.",
    domain: "Santé & Sécurité",
    source_code: "ILO-OSH-2001",
  },
  {
    term: "Culture de sécurité",
    english_term: "Safety culture",
    definition: "Ensemble des valeurs, attitudes, perceptions, compétences et comportements individuels et collectifs qui déterminent l'engagement et la pratique d'une organisation en matière de santé et sécurité.",
    domain: "Management SST",
    source_code: "ILO-C187",
  },
  {
    term: "Parties prenantes (parties intéressées)",
    english_term: "Stakeholders / Interested parties",
    definition: "Personne ou organisme pouvant avoir une incidence, être affecté ou avoir un point de vue susceptible d'être affecté par une décision ou une activité (travailleurs, direction, autorités, riverains, clients, sous-traitants).",
    domain: "Management QHSSE",
    source_code: "ISO-9001-2015",
  },
  {
    term: "Système de management intégré (SMI)",
    english_term: "Integrated Management System (IMS)",
    definition: "Dispositif organisationnel unifiant le pilotage de la Qualité, de la Santé-Sécurité et de l'Environnement autour d'une gouvernance, de processus et d'indicateurs cohérents.",
    domain: "Management QHSSE",
    source_code: "ISO-9001-2015",
  },
  {
    term: "Équipement de protection collective (EPC)",
    english_term: "Collective protective equipment",
    definition: "Dispositif technique conçu pour protéger simultanément l'ensemble des personnes exposées à un danger (garde-corps, aspiration à la source, encoffrement acoustique), prioritaire sur les EPI.",
    domain: "Prévention",
    source_code: "INRS-PGP",
  },
  {
    term: "Équipement de protection individuelle (EPI)",
    english_term: "Personal protective equipment (PPE)",
    definition: "Dispositif ou moyen destiné à être porté ou tenu par une personne afin de la protéger contre un ou plusieurs risques résiduels (casque, gants, appareil de protection respiratoire). Dernier recours dans la hiérarchie des contrôles.",
    domain: "Prévention",
    source_code: "NIOSH-HOC",
  },
];
