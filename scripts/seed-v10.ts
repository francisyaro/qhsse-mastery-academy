import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { contentBlocksSchema } from "../src/features/reader/content-schema.ts";
import { questionSeedSchema } from "../src/features/assessment/schemas.ts";
import { V10_REFERENCES } from "../src/content/v10/references.ts";
import { SEMESTER1_NEW_MODULES } from "../src/content/v10/semester1-modules.ts";
import { SEMESTER2_NEW_MODULES } from "../src/content/v10/semester2-modules.ts";
import { V10_QUESTIONS } from "../src/content/v10/questions.ts";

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

const allNewModules = [...SEMESTER1_NEW_MODULES, ...SEMESTER2_NEW_MODULES];
for (const mod of allNewModules) {
  for (const chap of mod.chapters) {
    for (const seg of chap.segments) contentBlocksSchema.parse(seg.contentBlocks);
  }
}
for (const q of V10_QUESTIONS) questionSeedSchema.parse(q);
console.log(`✓ Validation Zod réussie : ${allNewModules.length} nouveaux modules et ${V10_QUESTIONS.length} questions V1.0.`);

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const now = new Date().toISOString();

// 1. Nouvelles références bibliographiques
for (const ref of V10_REFERENCES) {
  const { error } = await supabase.from("source_references").upsert(ref, { onConflict: "code" });
  if (error) throw error;
}
const { data: allRefs } = await supabase.from("source_references").select("id, code, issuer, url, license_note");
const refByCode = new Map((allRefs ?? []).map((r) => [r.code, r]));

// 2. Niveau 1, Semestres 1 & 2, UE02 à UE06
const { data: lvl1, error: lvlErr } = await supabase
  .from("academic_levels")
  .select("id")
  .eq("code", "N1")
  .single();
if (lvlErr) throw lvlErr;

const { data: sem1 } = await supabase.from("semesters").select("id").eq("code", "N1-S1").single();
const { data: sem2, error: sem2Err } = await supabase
  .from("semesters")
  .upsert({ level_id: lvl1.id, code: "N1-S2", title: "Semestre 2 — Piliers QHSSE et synthèse", sort_order: 2 }, { onConflict: "code" })
  .select("id")
  .single();
if (sem2Err || !sem1) throw sem2Err ?? new Error("N1-S1 introuvable");

const UES = [
  { semId: sem1.id, code: "N1-S1-UE02", title: "UE02 — Sciences fondamentales appliquées I", sort: 2 },
  { semId: sem1.id, code: "N1-S1-UE03", title: "UE03 — Méthodologie et communication", sort: 3 },
  { semId: sem2.id, code: "N1-S2-UE04", title: "UE04 — Sciences fondamentales appliquées II", sort: 1 },
  { semId: sem2.id, code: "N1-S2-UE05", title: "UE05 — Piliers QHSSE et cadre juridique", sort: 2 },
  { semId: sem2.id, code: "N1-S2-UE06", title: "UE06 — Projet de synthèse Niveau 1", sort: 3 },
];

const ueIdByCode = new Map<string, string>();
for (const ue of UES) {
  const { data, error } = await supabase
    .from("teaching_units")
    .upsert({ semester_id: ue.semId, code: ue.code, title: ue.title, sort_order: ue.sort }, { onConflict: "code" })
    .select("id, code")
    .single();
  if (error) throw error;
  ueIdByCode.set(data.code, data.id);
}

// 3. Upsert 12 nouveaux modules + chapitres + segments + compétences + RAG
const modIdByCode = new Map<string, string>();
const segIdByCode = new Map<string, string>();

for (let i = 0; i < allNewModules.length; i++) {
  const mod = allNewModules[i]!;
  const ueId = ueIdByCode.get(mod.ueCode);
  if (!ueId) throw new Error(`UE introuvable : ${mod.ueCode}`);

  const { data: modRow, error: modErr } = await supabase
    .from("modules")
    .upsert(
      {
        teaching_unit_id: ueId,
        code: mod.code,
        title: mod.title,
        summary: mod.summary,
        prerequisites: mod.prerequisites,
        learning_objectives: mod.learningObjectives,
        expected_competencies: mod.expectedCompetencies,
        estimated_hours: mod.estimatedHours,
        sort_order: 4 + i,
        status: "published",
        confidence_level: mod.confidenceLevel,
        production_mode: "ai_assisted",
        published_at: now,
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  if (modErr) throw modErr;
  modIdByCode.set(mod.code, modRow.id);

  for (const rc of mod.referenceCodes) {
    const r = refByCode.get(rc);
    if (r) {
      await supabase
        .from("module_references")
        .upsert({ module_id: modRow.id, reference_id: r.id }, { onConflict: "module_id,reference_id" });
    }
  }

  // Compétences du module
  for (const comp of mod.expectedCompetencies) {
    const { data: cRow, error: cErr } = await supabase
      .from("competencies")
      .upsert(
        {
          code: comp.code,
          title: comp.label,
          description: `Compétence du module ${mod.code} (${mod.title}).`,
          domain: mod.title,
          nature: comp.nature,
          is_critical: false,
        },
        { onConflict: "code" },
      )
      .select("id")
      .single();
    if (cErr) throw cErr;
    await supabase
      .from("module_competencies")
      .upsert({ module_id: modRow.id, competency_id: cRow.id }, { onConflict: "module_id,competency_id" });
  }

  // Chapitres, segments & indexation RAG
  const primaryRef = refByCode.get(mod.referenceCodes[0] ?? "ILO-C155");
  for (let cIdx = 0; cIdx < mod.chapters.length; cIdx++) {
    const chap = mod.chapters[cIdx]!;
    const { data: chapRow, error: chapErr } = await supabase
      .from("chapters")
      .upsert(
        { module_id: modRow.id, code: chap.code, title: chap.title, summary: chap.summary, sort_order: cIdx + 1, status: "published" },
        { onConflict: "code" },
      )
      .select("id")
      .single();
    if (chapErr) throw chapErr;

    for (let sIdx = 0; sIdx < chap.segments.length; sIdx++) {
      const seg = chap.segments[sIdx]!;
      const { data: segRow, error: segErr } = await supabase
        .from("segments")
        .upsert(
          {
            chapter_id: chapRow.id,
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
      if (segErr) throw segErr;
      segIdByCode.set(seg.code, segRow.id);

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
}

// 4. Banques de questions, questions V1.0 et examens de modules (QHSSE-104..115)
const qIdByCode = new Map<string, string>();
for (const mod of allNewModules) {
  const modId = modIdByCode.get(mod.code)!;
  const { data: bank, error: bErr } = await supabase
    .from("question_banks")
    .upsert({ code: `BANK-${mod.code}`, module_id: modId, title: `Banque — ${mod.code}` }, { onConflict: "code" })
    .select("id")
    .single();
  if (bErr) throw bErr;

  const modQs = V10_QUESTIONS.filter((q) => q.moduleCode === mod.code);
  const modQIds: string[] = [];

  for (const q of modQs) {
    const { data: qRow, error: qErr } = await supabase
      .from("questions")
      .upsert(
        {
          bank_id: bank.id,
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
    if (qErr) throw qErr;
    qIdByCode.set(q.code, qRow.id);
    modQIds.push(qRow.id);

    const { data: qvRow, error: qvErr } = await supabase
      .from("question_versions")
      .upsert({ question_id: qRow.id, version: 1, prompt: q.prompt, payload: q.payload }, { onConflict: "question_id,version" })
      .select("id")
      .single();
    if (qvErr) throw qvErr;

    const { error: kErr } = await supabase
      .from("question_answer_keys")
      .upsert({ question_version_id: qvRow.id, correct_answer: q.correctAnswer, tolerance: q.tolerance, explanation: q.explanation }, { onConflict: "question_version_id" });
    if (kErr) throw kErr;
  }

  if (modQIds.length > 0) {
    const { data: exam, error: exErr } = await supabase
      .from("assessments")
      .upsert(
        {
          code: `EXAM-${mod.code}`,
          scope: "module",
          module_id: modId,
          title: `Examen final — ${mod.code} (${mod.title})`,
          description: `Validation du module ${mod.code} (seuil interne configurable : 80 %).`,
          question_count: modQIds.length,
          time_limit_minutes: 10,
          pass_threshold: 0.8,
          status: "published",
        },
        { onConflict: "code" },
      )
      .select("id")
      .single();
    if (exErr) throw exErr;
    for (const qid of modQIds) {
      await supabase
        .from("assessment_questions")
        .upsert({ assessment_id: exam.id, question_id: qid }, { onConflict: "assessment_id,question_id" });
    }
  }
}

// 5. Examens semestriels (N1-S1, N1-S2) et Examen final Niveau 1 (EXAM-N1-FINAL)
const { data: allQs } = await supabase.from("questions").select("id, code").eq("status", "published");
const allQIdByCode = new Map((allQs ?? []).map((q) => [q.code, q.id]));

const s1Codes = ["Q101-01", "Q101-04", "Q102-01", "Q102-04", "Q103-02", "Q104-01", "Q105-01", "Q106-01", "Q107-01", "Q108-01"];
const s2Codes = ["Q109-01", "Q110-01", "Q111-01", "Q112-01", "Q113-01", "Q114-01", "Q115-01"];
const finalCodes = [...s1Codes, ...s2Codes];

const LEVEL_EXAMS = [
  {
    code: "EXAM-N1-S1",
    scope: "semester",
    semester_id: sem1.id,
    level_id: lvl1.id,
    title: "Examen semestriel — Niveau 1 Semestre 1",
    description: "Évaluation transversale des UE01, UE02 et UE03 du Semestre 1 (seuil interne : 80 %).",
    question_count: 8,
    time_limit_minutes: 25,
    codes: s1Codes,
  },
  {
    code: "EXAM-N1-S2",
    scope: "semester",
    semester_id: sem2.id,
    level_id: lvl1.id,
    title: "Examen semestriel — Niveau 1 Semestre 2",
    description: "Évaluation transversale des UE04, UE05 et UE06 du Semestre 2 (seuil interne : 80 %).",
    question_count: 7,
    time_limit_minutes: 20,
    codes: s2Codes,
  },
  {
    code: "EXAM-N1-FINAL",
    scope: "level",
    semester_id: null,
    level_id: lvl1.id,
    title: "Examen final de niveau — Niveau 1 (Fondamentaux QHSSE)",
    description: "Examen global couvrant les 2 semestres et 6 UE du Niveau 1. La réussite (≥ 80 %) débloque le Certificat interne de réussite — Niveau 1.",
    question_count: 12,
    time_limit_minutes: 35,
    codes: finalCodes,
  },
];

for (const ex of LEVEL_EXAMS) {
  const { data: row, error } = await supabase
    .from("assessments")
    .upsert(
      {
        code: ex.code,
        scope: ex.scope,
        module_id: null,
        semester_id: ex.semester_id,
        level_id: ex.level_id,
        title: ex.title,
        description: ex.description,
        question_count: ex.question_count,
        time_limit_minutes: ex.time_limit_minutes,
        pass_threshold: 0.8,
        status: "published",
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  if (error) throw error;

  for (const qc of ex.codes) {
    const qid = allQIdByCode.get(qc);
    if (qid) {
      await supabase
        .from("assessment_questions")
        .upsert({ assessment_id: row.id, question_id: qid }, { onConflict: "assessment_id,question_id" });
    }
  }
}

console.log("✓ Seed V1.0 terminé : 2 semestres, 6 UE, 15 modules Niveau 1, examens de modules, examens semestriels et EXAM-N1-FINAL publiés.");
