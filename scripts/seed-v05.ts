import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { QHSSE_101 } from "../src/content/v02/qhsse-101.ts";
import { QHSSE_102 } from "../src/content/v02/qhsse-102.ts";
import { QHSSE_103 } from "../src/content/v02/qhsse-103.ts";
import { V02_GLOSSARY, V02_REFERENCES } from "../src/content/v02/references.ts";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && m[1] && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Variables Supabase manquantes.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const { data: mods } = await supabase.from("modules").select("id, code");
const { data: segs } = await supabase.from("segments").select("id, code");
const modIdByCode = new Map((mods ?? []).map((m) => [m.code, m.id]));
const segIdByCode = new Map((segs ?? []).map((s) => [s.code, s.id]));
const refByCode = new Map(V02_REFERENCES.map((r) => [r.code, r]));

function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4);
  return [...new Set(words)].slice(0, 30);
}

// 1. Indexer le corpus vérifié (segments V0.2 + glossaire) dans document_embeddings
let chunkCount = 0;
for (const mod of [QHSSE_101, QHSSE_102, QHSSE_103]) {
  const primaryRef = refByCode.get(mod.referenceCodes[0] ?? "ILO-C155") ?? V02_REFERENCES[0]!;
  for (const chap of mod.chapters) {
    for (const seg of chap.segments) {
      const plain = seg.contentBlocks
        .map((b) => {
          if (b.type === "paragraph" || b.type === "heading") return b.text;
          if (b.type === "callout") return `${b.title}: ${b.text}`;
          if (b.type === "list") return b.items.join(" ; ");
          if (b.type === "formula") return `${b.expression} — ${b.explanation}`;
          if (b.type === "table") return b.rows.map((r) => r.join(" | ")).join(" ; ");
          return "";
        })
        .filter(Boolean)
        .join("\n");

      const content = `${seg.title}. Objectif : ${seg.objective}\n${plain}\nSynthèse : ${seg.synthesis}`;
      const { error } = await supabase.from("document_embeddings").upsert(
        {
          chunk_code: `RAG-${seg.code}`,
          source_code: primaryRef.code,
          module_code: mod.code,
          title: `${mod.code} — ${seg.title}`,
          issuer: primaryRef.issuer,
          url: primaryRef.url,
          license_note: primaryRef.license_note,
          domain: mod.title,
          verification_status: "verified",
          content,
          keywords: extractKeywords(`${seg.title} ${seg.objective} ${seg.synthesis} ${plain}`),
        },
        { onConflict: "chunk_code" },
      );
      if (error) throw error;
      chunkCount++;
    }
  }
}

for (const g of V02_GLOSSARY) {
  const ref = (g.source_code ? refByCode.get(g.source_code) : undefined) ?? V02_REFERENCES[0]!;
  const slug = g.term
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40);
  await supabase.from("document_embeddings").upsert(
    {
      chunk_code: `RAG-GLOSS-${slug}`,
      source_code: ref.code,
      module_code: null,
      title: `Glossaire : ${g.term} (${g.english_term})`,
      issuer: ref.issuer,
      url: ref.url,
      license_note: ref.license_note,
      domain: g.domain,
      verification_status: "verified",
      content: `${g.term} (${g.english_term}) : ${g.definition}`,
      keywords: extractKeywords(`${g.term} ${g.english_term} ${g.definition}`),
    },
    { onConflict: "chunk_code" },
  );
  chunkCount++;
}
console.log(`✓ ${chunkCount} extraits documentaires vérifiés indexés pour le moteur RAG.`);

// 2. Grilles de correction ouverte (grading_rubrics)
const RUBRICS = [
  {
    code: "RUB-QHSSE-101",
    moduleCode: "QHSSE-101",
    segmentCode: "QHSSE-101-C04-S01",
    title: "Réponse argumentée — Responsabilité employeur vs préventeur QHSSE",
    prompt:
      "Un chef d'atelier affirme : « La sécurité, c'est uniquement l'affaire du service HSE. » Rédigez une réponse professionnelle argumentée expliquant la répartition réelle des responsabilités entre employeur, encadrement opérationnel et préventeur QHSSE.",
    criteria: [
      { id: "c1", label: "Rappeler la responsabilité première de l'employeur (OIT C155)", weight: 0.35, keywords: ["employeur", "responsable", "responsabilite", "oit", "c155"] },
      { id: "c2", label: "Expliquer le rôle de la ligne managériale / chef d'atelier sur le terrain", weight: 0.35, keywords: ["encadrement", "chef", "manager", "autorite", "quotidien", "operations"] },
      { id: "c3", label: "Préciser le rôle de conseil, d'outillage et de contrôle du préventeur", weight: 0.30, keywords: ["conseil", "preventeur", "methodologie", "alerte", "appui", "controle"] },
    ],
    referenceAnswer:
      "Selon les principes internationaux (OIT C155), la responsabilité première de la santé et de la sécurité incombe à l'employeur. Le chef d'atelier, qui organise le travail quotidien et détient l'autorité opérationnelle, intègre directement la prévention dans la conduite des tâches. Le service QHSSE joue un rôle de conseil, d'appui méthodologique, d'alerte et de contrôle, sans se substituer à l'encadrement.",
  },
  {
    code: "RUB-QHSSE-102",
    moduleCode: "QHSSE-102",
    segmentCode: "QHSSE-102-C08-S01",
    title: "Analyse ouverte — Appliquer la hiérarchie NIOSH à une exposition chimique",
    prompt:
      "Des opérateurs utilisent un dégraissant solvanté volatile dans un atelier mal ventilé. Proposez et justifiez un plan de maîtrise respectant la hiérarchie des contrôles (NIOSH), en expliquant pourquoi les masques respiratoires (EPI) ne suffisent pas seuls.",
    criteria: [
      { id: "c1", label: "Proposer élimination ou substitution en priorité", weight: 0.35, keywords: ["elimination", "substitution", "remplacer", "aqueux", "lessiviel", "moins dangereux"] },
      { id: "c2", label: "Intégrer des mesures techniques / protection collective (aspiration à la source)", weight: 0.35, keywords: ["aspiration", "ventilation", "source", "collective", "epc", "ingenierie", "captage"] },
      { id: "c3", label: "Justifier le rang des EPI comme dernier recours (risque résiduel)", weight: 0.30, keywords: ["epi", "dernier recours", "residuel", "masque", "individuelle"] },
    ],
    referenceAnswer:
      "En priorité, il faut chercher à éliminer l'opération ou substituer le solvant toxique par un procédé aqueux moins dangereux. À défaut, installer une aspiration/captage à la source (mesure technique / protection collective) complétée par des mesures organisationnelles (formation, réduction des durées d'exposition). Les appareils de protection respiratoire (EPI) n'interviennent qu'en dernier recours pour le risque résiduel, car ils ne suppriment pas le danger.",
  },
  {
    code: "RUB-QHSSE-103",
    moduleCode: "QHSSE-103",
    segmentCode: "QHSSE-103-C08-S01",
    title: "Étude de cas ouverte — Zéro presqu'accident et culture de sécurité",
    prompt:
      "Dans un entrepôt logistique de 150 salariés, zéro presqu'accident a été déclaré en un an alors que 4 accidents avec arrêt ont eu lieu. Expliquez ce paradoxe et proposez trois actions concrètes pour développer une culture de sécurité juste.",
    criteria: [
      { id: "c1", label: "Identifier la sous-déclaration (crainte de sanction / manque de confiance)", weight: 0.35, keywords: ["sous-declaration", "crainte", "sanction", "confiance", "blame"] },
      { id: "c2", label: "Définir la culture juste (distinguer erreur honnête et violation délibérée)", weight: 0.30, keywords: ["culture juste", "erreur", "apprentissage", "violation"] },
      { id: "c3", label: "Proposer des actions concrètes (canal simple, retour rapide, exemplarité direction)", weight: 0.35, keywords: ["retour", "action", "direction", "participation", "simple", "declaration"] },
    ],
    referenceAnswer:
      "L'absence de presqu'accidents déclarés alors que des accidents surviennent révèle une sous-déclaration liée à la crainte de blâme ou au sentiment d'inutilité. Une culture juste distingue l'erreur honnête (source d'apprentissage) de la violation délibérée. Trois actions clés : simplifier la déclaration terrain, traiter rapidement chaque signalement avec retour visible aux équipes, et démontrer l'exemplarité de la direction.",
  },
];

for (const rub of RUBRICS) {
  const modId = modIdByCode.get(rub.moduleCode);
  const segId = segIdByCode.get(rub.segmentCode) ?? null;
  if (!modId) continue;
  const { error } = await supabase.from("grading_rubrics").upsert(
    {
      code: rub.code,
      module_id: modId,
      segment_id: segId,
      title: rub.title,
      prompt: rub.prompt,
      criteria: rub.criteria,
      reference_answer: rub.referenceAnswer,
      min_confidence: 0.75,
      status: "published",
    },
    { onConflict: "code" },
  );
  if (error) throw error;
}
console.log(`✓ ${RUBRICS.length} grilles de correction ouverte synchronisées.`);

// 3. Cartes de mémorisation (répétition espacée SM-2)
const FLASHCARDS = [
  { code: "FC-101-1", mod: "QHSSE-101", seg: "QHSSE-101-C01-S01", src: "ISO-9001-2015", front: "Que signifient les 5 lettres de l'acronyme QHSSE ?", back: "Qualité, Hygiène, Santé, Sécurité et Environnement." },
  { code: "FC-101-2", mod: "QHSSE-101", seg: "QHSSE-101-C06-S01", src: "ISO-45001-2018", front: "Quelle est la différence juridique entre un Code du travail et ISO 45001:2018 ?", back: "Le Code du travail est une obligation réglementaire impérative ; ISO 45001 est une norme volontaire (sauf exigence contractuelle) qui ne prime jamais sur la loi." },
  { code: "FC-101-3", mod: "QHSSE-101", seg: "QHSSE-101-C07-S01", src: "ILO-OSH-2001", front: "Citez trois coûts indirects d'un accident du travail.", back: "Arrêt de production, temps d'enquête et remplacement du salarié, retards de livraison / perte de réputation." },
  { code: "FC-101-4", mod: "QHSSE-101", seg: "QHSSE-101-C08-S01", src: "INRS-PGP", front: "Quelle distinction fondamentale fait-on entre travail prescrit et travail réel ?", back: "Le travail prescrit correspond aux procédures théoriques ; le travail réel est ce que réalisent effectivement les opérateurs face aux aléas du terrain." },
  { code: "FC-102-1", mod: "QHSSE-102", seg: "QHSSE-102-C01-S01", src: "ISO-45001-2018", front: "Quelle est la différence entre un danger et un risque ?", back: "Le danger est la source intrinsèque de dommage ; le risque est la combinaison de la probabilité d'occurrence d'un événement dangereux et de la gravité des dommages potentiels." },
  { code: "FC-102-2", mod: "QHSSE-102", seg: "QHSSE-102-C03-S01", src: "INRS-PGP", front: "Quelles sont les 4 étapes de la chaîne d'apparition d'un dommage ?", back: "1) Danger → 2) Situation dangereuse (exposition) → 3) Événement déclencheur → 4) Dommage." },
  { code: "FC-102-3", mod: "QHSSE-102", seg: "QHSSE-102-C08-S01", src: "NIOSH-HOC", front: "Énoncez dans l'ordre les 5 niveaux de la hiérarchie des mesures de maîtrise (NIOSH).", back: "1) Élimination, 2) Substitution, 3) Mesures techniques (ingénierie), 4) Mesures organisationnelles, 5) EPI (dernier recours)." },
  { code: "FC-102-4", mod: "QHSSE-102", seg: "QHSSE-102-C09-S01", src: "EU-OSHA-RA", front: "Pourquoi un risque rare mais mortel (P=1, G=4) ne doit-il jamais être banalisé ?", back: "Parce que la gravité potentielle reste mortelle ; la faible fréquence n'autorise pas à supprimer les barrières de sécurité critiques." },
  { code: "FC-103-1", mod: "QHSSE-103", seg: "QHSSE-103-C02-S01", src: "ILO-OSH-2001", front: "Quelle est la formule classique du Taux de Fréquence (TF) des accidents du travail ?", back: "TF = (Nombre d'AT avec arrêt × 1 000 000) / Nombre d'heures travaillées." },
  { code: "FC-103-2", mod: "QHSSE-103", seg: "QHSSE-103-C03-S01", src: "WHO-OSH", front: "Qu'est-ce qui distingue une maladie professionnelle d'un accident du travail ?", back: "L'accident du travail est soudain ; la maladie professionnelle résulte d'une exposition prolongée ou répétée, souvent avec un temps de latence." },
  { code: "FC-103-3", mod: "QHSSE-103", seg: "QHSSE-103-C06-S01", src: "ILO-C155", front: "Que prévoit l'article 21 de la convention OIT n° 155 concernant le coût des EPI ?", back: "Les mesures de sécurité et d'hygiène du travail ne doivent entraîner aucune dépense pour les travailleurs." },
  { code: "FC-103-4", mod: "QHSSE-103", seg: "QHSSE-103-C08-S01", src: "ILO-C187", front: "Que signifie une « culture juste » en santé et sécurité au travail ?", back: "Une culture qui distingue l'erreur honnête (source d'apprentissage collectif) de la violation délibérée et répétée, encourageant la remontée des alertes." },
];

for (const fc of FLASHCARDS) {
  const modId = modIdByCode.get(fc.mod);
  const segId = segIdByCode.get(fc.seg) ?? null;
  if (!modId) continue;
  const { error } = await supabase.from("flashcards").upsert(
    {
      code: fc.code,
      module_id: modId,
      segment_id: segId,
      front: fc.front,
      back: fc.back,
      source_code: fc.src,
    },
    { onConflict: "code" },
  );
  if (error) throw error;
}
console.log(`✓ ${FLASHCARDS.length} cartes de mémorisation (SM-2) synchronisées.`);
