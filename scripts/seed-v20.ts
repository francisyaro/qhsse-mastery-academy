import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { contentBlocksSchema } from "../src/features/reader/content-schema.ts";
import { questionSeedSchema } from "../src/features/assessment/schemas.ts";
import { LEVEL2_MODULES } from "../src/content/v20/level2-modules.ts";
import { LEVEL3_MODULES } from "../src/content/v20/level3-modules.ts";
import { V20_QUESTIONS } from "../src/content/v20/questions.ts";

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

const allMods = [...LEVEL2_MODULES, ...LEVEL3_MODULES];
for (const mod of allMods) {
  for (const chap of mod.chapters) {
    for (const seg of chap.segments) contentBlocksSchema.parse(seg.contentBlocks);
  }
}
for (const q of V20_QUESTIONS) questionSeedSchema.parse(q);
console.log(`✓ Validation Zod réussie : ${allMods.length} modules N2/N3 et ${V20_QUESTIONS.length} questions V2.0.`);

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const now = new Date().toISOString();

const { data: lp } = await supabase.from("learning_paths").select("id").eq("code", "PARCOURS-QHSSE").single();
const { data: allRefs } = await supabase.from("source_references").select("id, code, issuer, url, license_note");
const refByCode = new Map((allRefs ?? []).map((r) => [r.code, r]));

// 1. Niveaux N2 & N3
const LEVELS = [
  {
    code: "N2",
    title: "Niveau 2 — Technicien QHSSE",
    internal_reference: "Niveau pédagogique interne inspiré L2",
    description: "Maîtrise opérationnelle des risques professionnels, de l'hygiène industrielle, de l'ergonomie, de la métrologie, de la sécurité incendie et des déchets.",
    sort_order: 2,
    estimated_hours: 400,
  },
  {
    code: "N3",
    title: "Niveau 3 — Chargé QHSSE",
    internal_reference: "Niveau pédagogique interne inspiré L3",
    description: "Systèmes de management intégrés (ISO 9001/14001/45001), HIRA/JSA/AMDEC, arbre des causes, audit interne, plans de prévention et projet multidisciplinaire.",
    sort_order: 3,
    estimated_hours: 400,
  },
];

const levelIdByCode = new Map<string, string>();
for (const l of LEVELS) {
  const { data, error } = await supabase
    .from("academic_levels")
    .upsert({ ...l, learning_path_id: lp!.id, status: "published" }, { onConflict: "code" })
    .select("id, code")
    .single();
  if (error) throw error;
  levelIdByCode.set(data.code, data.id);
}

// 2. Semestres & UE pour N2 et N3
const SEMESTERS = [
  { levelCode: "N2", code: "N2-S1", title: "Niveau 2 — Semestre 1", sort_order: 1 },
  { levelCode: "N2", code: "N2-S2", title: "Niveau 2 — Semestre 2", sort_order: 2 },
  { levelCode: "N3", code: "N3-S1", title: "Niveau 3 — Semestre 1", sort_order: 1 },
  { levelCode: "N3", code: "N3-S2", title: "Niveau 3 — Semestre 2", sort_order: 2 },
];
const semIdByCode = new Map<string, string>();
for (const s of SEMESTERS) {
  const { data, error } = await supabase
    .from("semesters")
    .upsert({ level_id: levelIdByCode.get(s.levelCode)!, code: s.code, title: s.title, sort_order: s.sort_order }, { onConflict: "code" })
    .select("id, code")
    .single();
  if (error) throw error;
  semIdByCode.set(data.code, data.id);
}

const UES = [
  { sem: "N2-S1", code: "N2-S1-UE01", title: "UE01 — Évaluation des risques & Hygiène", sort: 1 },
  { sem: "N2-S1", code: "N2-S1-UE02", title: "UE02 — Ergonomie et postes de travail", sort: 2 },
  { sem: "N2-S2", code: "N2-S2-UE03", title: "UE03 — Risques techniques, CMR & biologiques", sort: 1 },
  { sem: "N2-S2", code: "N2-S2-UE04", title: "UE04 — Incendie, inspection & déchets", sort: 2 },
  { sem: "N3-S1", code: "N3-S1-UE01", title: "UE01 — Systèmes intégrés & HIRA/JSA/AMDEC", sort: 1 },
  { sem: "N3-S1", code: "N3-S1-UE02", title: "UE02 — Analyse d'accidents & arbre des causes", sort: 2 },
  { sem: "N3-S2", code: "N3-S2-UE03", title: "UE03 — Audit interne, veille & plans d'urgence", sort: 1 },
  { sem: "N3-S2", code: "N3-S2-UE04", title: "UE04 — Indicateurs & Projet de fin de niveau 3", sort: 2 },
];
const ueIdByCode = new Map<string, string>();
for (const u of UES) {
  const { data, error } = await supabase
    .from("teaching_units")
    .upsert({ semester_id: semIdByCode.get(u.sem)!, code: u.code, title: u.title, sort_order: u.sort }, { onConflict: "code" })
    .select("id, code")
    .single();
  if (error) throw error;
  ueIdByCode.set(data.code, data.id);
}

// 3. Modules, chapitres, segments, compétences, questions et examens
const modIdByCode = new Map<string, string>();
const segIdByCode = new Map<string, string>();
const qIdByCode = new Map<string, string>();

for (let i = 0; i < allMods.length; i++) {
  const mod = allMods[i]!;
  const { data: modRow, error: mErr } = await supabase
    .from("modules")
    .upsert(
      {
        teaching_unit_id: ueIdByCode.get(mod.ueCode)!,
        code: mod.code,
        title: mod.title,
        summary: mod.summary,
        prerequisites: mod.prerequisites,
        learning_objectives: mod.learningObjectives,
        expected_competencies: mod.expectedCompetencies,
        estimated_hours: mod.estimatedHours,
        sort_order: 20 + i,
        status: "published",
        confidence_level: mod.confidenceLevel,
        production_mode: "ai_assisted",
        published_at: now,
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  if (mErr) throw mErr;
  modIdByCode.set(mod.code, modRow.id);

  for (const rc of mod.referenceCodes) {
    const r = refByCode.get(rc);
    if (r) {
      await supabase
        .from("module_references")
        .upsert({ module_id: modRow.id, reference_id: r.id }, { onConflict: "module_id,reference_id" });
    }
  }

  for (const comp of mod.expectedCompetencies) {
    const { data: cRow } = await supabase
      .from("competencies")
      .upsert(
        { code: comp.code, title: comp.label, description: `Compétence ${mod.code}.`, domain: mod.title, nature: comp.nature },
        { onConflict: "code" },
      )
      .select("id")
      .single();
    if (cRow) {
      await supabase
        .from("module_competencies")
        .upsert({ module_id: modRow.id, competency_id: cRow.id }, { onConflict: "module_id,competency_id" });
    }
  }

  const primaryRef = refByCode.get(mod.referenceCodes[0] ?? "ILO-OSH-2001");
  for (let cIdx = 0; cIdx < mod.chapters.length; cIdx++) {
    const chap = mod.chapters[cIdx]!;
    const { data: chapRow } = await supabase
      .from("chapters")
      .upsert({ module_id: modRow.id, code: chap.code, title: chap.title, summary: chap.summary, sort_order: cIdx + 1, status: "published" }, { onConflict: "code" })
      .select("id")
      .single();

    for (let sIdx = 0; sIdx < chap.segments.length; sIdx++) {
      const seg = chap.segments[sIdx]!;
      const { data: segRow } = await supabase
        .from("segments")
        .upsert(
          {
            chapter_id: chapRow!.id,
            code: seg.code,
            title: seg.title,
            objective: seg.objective,
            bloom_level: seg.bloomLevel,
            estimated_minutes: seg.estimatedMinutes,
            content_blocks: seg.contentBlocks,
            synthesis: seg.synthesis,
            sort_order: sIdx + 1,
            status: "published",
            confidence_level: seg.confidenceLevel,
            production_mode: "ai_assisted",
            published_at: now,
          },
          { onConflict: "code" },
        )
        .select("id")
        .single();
      if (segRow) segIdByCode.set(seg.code, segRow.id);

      if (primaryRef) {
        await supabase.from("document_embeddings").upsert(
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
            content: `${seg.title}. Objectif : ${seg.objective}. Synthèse : ${seg.synthesis}`,
            keywords: `${seg.title} ${seg.objective} ${seg.synthesis}`
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9\s-]/g, " ")
              .split(/\s+/)
              .filter((w) => w.length >= 4)
              .slice(0, 25),
          },
          { onConflict: "chunk_code" },
        );
      }
    }
  }

  // Banque + questions du module + examen
  const { data: bank } = await supabase
    .from("question_banks")
    .upsert({ code: `BANK-${mod.code}`, module_id: modRow.id, title: `Banque — ${mod.code}` }, { onConflict: "code" })
    .select("id")
    .single();

  const modQs = V20_QUESTIONS.filter((q) => q.moduleCode === mod.code);
  const modQIds: string[] = [];
  for (const q of modQs) {
    const { data: qRow } = await supabase
      .from("questions")
      .upsert(
        {
          bank_id: bank!.id,
          segment_id: segIdByCode.get(q.segmentCode) ?? null,
          code: q.code,
          question_type: q.questionType,
          objective_code: q.objectiveCode,
          competency_code: q.competencyCode,
          bloom_level: q.bloomLevel,
          difficulty: q.difficulty,
          points: q.points,
          source_code: q.sourceCode,
          status: "published",
          current_version: 1,
        },
        { onConflict: "code" },
      )
      .select("id")
      .single();
    if (!qRow) continue;
    qIdByCode.set(q.code, qRow.id);
    modQIds.push(qRow.id);

    const { data: qvRow } = await supabase
      .from("question_versions")
      .upsert({ question_id: qRow.id, version: 1, prompt: q.prompt, payload: q.payload }, { onConflict: "question_id,version" })
      .select("id")
      .single();

    await supabase.from("question_answer_keys").upsert(
      { question_version_id: qvRow!.id, correct_answer: q.correctAnswer, tolerance: q.tolerance, explanation: q.explanation },
      { onConflict: "question_version_id" },
    );
  }

  if (modQIds.length > 0) {
    const { data: ex } = await supabase
      .from("assessments")
      .upsert(
        {
          code: `EXAM-${mod.code}`,
          scope: "module",
          module_id: modRow.id,
          title: `Examen final — ${mod.code} (${mod.title})`,
          description: `Validation opérationnelle du module ${mod.code} (seuil interne : 80 %).`,
          question_count: modQIds.length,
          time_limit_minutes: 10,
          pass_threshold: 0.8,
          status: "published",
        },
        { onConflict: "code" },
      )
      .select("id")
      .single();
    for (const qid of modQIds) {
      await supabase
        .from("assessment_questions")
        .upsert({ assessment_id: ex!.id, question_id: qid }, { onConflict: "assessment_id,question_id" });
    }
  }
}

// 4. Examens finaux Niveau 2 & Niveau 3
const FINAL_EXAMS = [
  {
    code: "EXAM-N2-FINAL",
    levelCode: "N2",
    title: "Examen final de niveau — Niveau 2 (Technicien QHSSE)",
    description: "Évaluation complète des compétences opérationnelles Technicien QHSSE (seuil interne 80 %). Débloque le Certificat interne Niveau 2.",
    qCodes: ["Q201-01", "Q202-01", "Q203-01", "Q204-01", "Q205-01", "Q206-01"],
  },
  {
    code: "EXAM-N3-FINAL",
    levelCode: "N3",
    title: "Examen final de niveau — Niveau 3 (Chargé QHSSE)",
    description: "Évaluation complète SMI, HIRA/AMDEC, arbre des causes, audit interne, coactivité et indicateurs (seuil interne 80 %). Débloque le Certificat interne Niveau 3.",
    qCodes: ["Q301-01", "Q302-01", "Q303-01", "Q304-01", "Q305-01", "Q306-01"],
  },
];

for (const ex of FINAL_EXAMS) {
  const { data: row } = await supabase
    .from("assessments")
    .upsert(
      {
        code: ex.code,
        scope: "level",
        module_id: null,
        level_id: levelIdByCode.get(ex.levelCode)!,
        title: ex.title,
        description: ex.description,
        question_count: ex.qCodes.length,
        time_limit_minutes: 25,
        pass_threshold: 0.8,
        status: "published",
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  for (const qc of ex.qCodes) {
    const qid = qIdByCode.get(qc);
    if (qid) {
      await supabase
        .from("assessment_questions")
        .upsert({ assessment_id: row!.id, question_id: qid }, { onConflict: "assessment_id,question_id" });
    }
  }
}

console.log("✓ Seed V2.0 terminé : Niveaux N2 & N3, 12 nouveaux modules (27 au total), EXAM-N2-FINAL et EXAM-N3-FINAL publiés.");
