import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { contentBlocksSchema } from "../src/features/reader/content-schema.ts";
import { questionSeedSchema } from "../src/features/assessment/schemas.ts";
import { MASTER_MODULES, V30_QUESTIONS } from "../src/content/v30/master-modules.ts";
import { V30_SIMULATIONS } from "../src/content/v30/simulations.ts";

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

for (const mod of MASTER_MODULES) {
  for (const chap of mod.chapters) {
    for (const seg of chap.segments) contentBlocksSchema.parse(seg.contentBlocks);
  }
}
for (const q of V30_QUESTIONS) questionSeedSchema.parse(q);
console.log(
  `✓ Validation Zod réussie : ${MASTER_MODULES.length} modules N4/N5, ${V30_QUESTIONS.length} questions et ${V30_SIMULATIONS.length} simulations V3.0.`,
);

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const now = new Date().toISOString();

const { data: lp } = await supabase.from("learning_paths").select("id").eq("code", "PARCOURS-QHSSE").single();
const { data: allRefs } = await supabase.from("source_references").select("id, code, issuer, url, license_note");
const refByCode = new Map((allRefs ?? []).map((r) => [r.code, r]));

// 1. Niveaux N4 & N5
const LEVELS = [
  {
    code: "N4",
    title: "Niveau 4 — Manager QHSSE",
    internal_reference: "Niveau pédagogique interne inspiré M1",
    description:
      "Management stratégique QHSSE, leadership, culture de sécurité, ISO 31000 & ISO 19011, gestion des sous-traitants, prévention primaire des RPS, gestion de crise et continuité d'activité.",
    sort_order: 4,
    estimated_hours: 400,
  },
  {
    code: "N5",
    title: "Niveau 5 — Expertise QHSSE avancée",
    internal_reference: "Niveau pédagogique interne inspiré M2",
    description:
      "Sécurité des procédés (HAZID, HAZOP, Bow-Tie, LOPA/SIL), atmosphères explosives ATEX, risques industriels majeurs, études d'impact environnemental (ERC) et méthodologie de recherche appliquée.",
    sort_order: 5,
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

// 2. Semestres & UE pour N4 et N5
const SEMESTERS = [
  { levelCode: "N4", code: "N4-S1", title: "Niveau 4 — Semestre 1", sort_order: 1 },
  { levelCode: "N4", code: "N4-S2", title: "Niveau 4 — Semestre 2", sort_order: 2 },
  { levelCode: "N5", code: "N5-S1", title: "Niveau 5 — Semestre 1", sort_order: 1 },
  { levelCode: "N5", code: "N5-S2", title: "Niveau 5 — Semestre 2", sort_order: 2 },
];
const semIdByCode = new Map<string, string>();
for (const s of SEMESTERS) {
  const { data, error } = await supabase
    .from("semesters")
    .upsert(
      { level_id: levelIdByCode.get(s.levelCode)!, code: s.code, title: s.title, sort_order: s.sort_order },
      { onConflict: "code" },
    )
    .select("id, code")
    .single();
  if (error) throw error;
  semIdByCode.set(data.code, data.id);
}

const UES = [
  { sem: "N4-S1", code: "N4-S1-UE01", title: "UE01 — Stratégie, leadership, ISO 31000 & audits", sort: 1 },
  { sem: "N4-S2", code: "N4-S2-UE02", title: "UE02 — Sous-traitants, RPS, crises & continuité", sort: 2 },
  { sem: "N5-S1", code: "N5-S1-UE01", title: "UE01 — Sécurité des procédés (HAZOP, Bow-Tie, LOPA)", sort: 1 },
  { sem: "N5-S2", code: "N5-S2-UE02", title: "UE02 — ATEX, EIES & Recherche appliquée", sort: 2 },
];
const ueIdByCode = new Map<string, string>();
for (const u of UES) {
  const { data, error } = await supabase
    .from("teaching_units")
    .upsert(
      { semester_id: semIdByCode.get(u.sem)!, code: u.code, title: u.title, sort_order: u.sort },
      { onConflict: "code" },
    )
    .select("id, code")
    .single();
  if (error) throw error;
  ueIdByCode.set(data.code, data.id);
}

// 3. Modules, chapitres, segments, compétences, RAG, questions et examens
const segIdByCode = new Map<string, string>();
const qIdByCode = new Map<string, string>();

for (let i = 0; i < MASTER_MODULES.length; i++) {
  const mod = MASTER_MODULES[i]!;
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
        sort_order: 40 + i,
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
      .upsert(
        { module_id: modRow.id, code: chap.code, title: chap.title, summary: chap.summary, sort_order: cIdx + 1, status: "published" },
        { onConflict: "code" },
      )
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

  const { data: bank } = await supabase
    .from("question_banks")
    .upsert({ code: `BANK-${mod.code}`, module_id: modRow.id, title: `Banque — ${mod.code}` }, { onConflict: "code" })
    .select("id")
    .single();

  const modQs = V30_QUESTIONS.filter((q) => q.moduleCode === mod.code);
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
          description: `Validation avancée du module ${mod.code} (seuil interne : 80 %).`,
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

// 4. Examens finaux Niveau 4 & Niveau 5
const FINAL_EXAMS = [
  {
    code: "EXAM-N4-FINAL",
    levelCode: "N4",
    title: "Examen final de niveau — Niveau 4 (Manager QHSSE)",
    description:
      "Évaluation de synthèse Master 1 interne : leadership, culture de sécurité, ISO 31000/19011, sous-traitance, RPS et gestion de crise (seuil interne 80 %).",
    qCodes: ["Q401-01", "Q402-01", "Q403-01", "Q404-01"],
  },
  {
    code: "EXAM-N5-FINAL",
    levelCode: "N5",
    title: "Examen final de niveau — Niveau 5 (Expertise QHSSE avancée)",
    description:
      "Évaluation de synthèse Master 2 interne : HAZOP, Bow-Tie, LOPA, ATEX et séquence ERC / méthodologie de recherche (seuil interne 80 %).",
    qCodes: ["Q501-01", "Q502-01", "Q503-01", "Q504-01"],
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

// 5. Simulations du Laboratoire Virtuel QHSSE
for (const sim of V30_SIMULATIONS) {
  const { data: simRow, error: sErr } = await supabase
    .from("simulations")
    .upsert(
      {
        code: sim.code,
        category: sim.category,
        title: sim.title,
        role_level: sim.roleLevel,
        difficulty: sim.difficulty,
        description: sim.description,
        briefing_data: sim.briefingData,
        status: "published",
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  if (sErr) throw sErr;

  for (const sc of sim.scenarios) {
    const { data: scRow, error: scErr } = await supabase
      .from("simulation_scenarios")
      .upsert(
        {
          simulation_id: simRow.id,
          step_order: sc.stepOrder,
          prompt: sc.prompt,
          data_sheet: sc.dataSheet,
          options: sc.options,
        },
        { onConflict: "simulation_id,step_order" },
      )
      .select("id")
      .single();
    if (scErr) throw scErr;

    const { error: kErr } = await supabase.from("simulation_answer_keys").upsert(
      {
        scenario_id: scRow.id,
        best_option_id: sc.bestOptionId,
        rationale: sc.rationale,
      },
      { onConflict: "scenario_id" },
    );
    if (kErr) throw kErr;
  }
}

console.log(
  "✓ Seed V3.0 terminé : Niveaux N4 & N5, 8 nouveaux modules (35 au total), EXAM-N4-FINAL, EXAM-N5-FINAL et 4 simulations du Laboratoire Virtuel publiés.",
);
