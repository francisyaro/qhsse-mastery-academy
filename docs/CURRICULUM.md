# Architecture pédagogique (curriculum)

> Niveaux **internes** inspirés de la Licence et du Master. Aucune équivalence ECTS ni reconnaissance universitaire. Volumes horaires **indicatifs**, à ajuster selon l'analyse comparative (V1.0).

## 1. Hiérarchie et identifiants stables
`Parcours → Niveau → Semestre → UE → Module → Chapitre → Segment → Activité → Évaluation`

Identifiants lisibles et stables (slugs) + UUID en base :
`N1` (niveau) · `N1-S1` (semestre) · `N1-S1-UE01` · `QHSSE-101` (module) · `QHSSE-101-C02` (chapitre) · `QHSSE-101-C02-S03` (segment). Le code ne change jamais ; les révisions incrémentent `version`.

## 2. Niveaux et volume indicatif (total 2 400 h configurable)
| Niveau | Intitulé | Inspiration | Volume indicatif |
|---|---|---|---|
| N1 | Fondamentaux QHSSE | L1 | 400 h |
| N2 | Technicien QHSSE | L2 | 400 h |
| N3 | Chargé QHSSE | L3 | 400 h |
| N4 | Manager QHSSE | M1 | 350 h |
| N5 | Expertise QHSSE avancée | M2 | 350 h |
| N6 | Préparation qualifications internationales | — | 300 h |
| N7 | Expertise professionnelle et conseil | — | 200 h |
À 38 h/semaine ≈ 63 semaines de travail effectif hors consolidation. Les disciplines par niveau sont celles du prompt maître (section 6), reprises ici comme référence.

## 3. Proposition de structure N1 (à affiner en V1.0)
**Semestre 1** — UE01 Découverte QHSSE (Introduction au QHSSE ; Dangers, risques et prévention ; Fondamentaux SST) · UE02 Sciences fondamentales I (Chimie générale ; Physique appliquée ; Mathématiques appliquées) · UE03 Méthodologie (Méthodologie universitaire ; Communication professionnelle).
**Semestre 2** — UE04 Sciences fondamentales II (Biologie humaine ; Statistiques descriptives) · UE05 Piliers QHSSE (Qualité ; Environnement ; Droit du travail ; Introduction hygiène industrielle) · UE06 Projet de synthèse.

## 4. Modèle de module (obligatoire)
Présentation · prérequis · objectifs mesurables (verbes de Bloom) · compétences · durée · test diagnostique · chapitres · segments · exemples professionnels · illustrations utiles · exercices · évaluations intermédiaires · étude de cas · évaluation finale · synthèse · glossaire · références vérifiables · ressources complémentaires.

## 5. Modèle de segment (10–25 min)
Objectif · introduction · explication progressive · exemple concret · illustration (si pertinente) · exercice d'application · synthèse · évaluation courte (3–6 questions) · correction argumentée.

## 6. Taxonomie de Bloom
Chaque objectif et chaque question porte un niveau Bloom (1 Mémoriser → 6 Créer). Cible indicative : N1 majoritairement 1–3 ; N3 3–4 ; N5/N7 4–6.

## 7. Progression et maîtrise
1. Consulter → 2. Exercer → 3. Évaluation segment (≥ 80 %) → 4. Correction → 5. Remédiation si échec → 6. Nouvelle tentative (questions différentes tirées de la banque) → 7. Déblocage du segment suivant → 8. Examen de module (≥ 80 % + critères essentiels des compétences critiques) → 9. Validation des compétences.
Consulter ≠ maîtriser. Seuils = paramètres internes (`system_settings`).

## 8. Remédiation
Objectifs échoués identifiés via le lien question→objectif ; segments à revoir recommandés ; délai minimal configurable entre tentatives ; nouvelle sélection équilibrée excluant au maximum les questions déjà vues ; historique et courbe d'amélioration.

## 9. Gouvernance des contenus
Métadonnées : auteur / mécanisme de production (humain, IA assistée, IA), dates, références, version, statut, niveau de confiance documentaire (A : source primaire réglementaire/normative ou institutionnelle ; B : publication scientifique/manuel reconnu ; C : source secondaire ; D : non sourcé → interdit à la publication). Contrôles distincts : références, citations, contradictions, calculs, cohérence pédagogique, réglementaire, droits. Contenus critiques de sécurité non vérifiés ⇒ exclus de la certification.

## 10. Modules exemplaires V0.2
QHSSE-101 Introduction générale au QHSSE · QHSSE-102 Dangers, risques et principes de prévention · QHSSE-103 Fondamentaux de la SST (plans du prompt maître, à affiner sur sources : ILO C155/C187, ILO-OSH 2001, EU-OSHA OSHwiki, INRS, NIOSH hiérarchie des contrôles, ISO 45001:2018 [référence seulement]).

## 11. Distinction des acquis
Chaque compétence est typée : `knowledge` (théorie), `simulated_skill` (démontrée en simulation/cas), `field_required` (nécessite une pratique réelle — jamais validée par la plateforme seule).
