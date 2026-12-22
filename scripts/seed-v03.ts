import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { questionSeedSchema } from "../src/features/assessment/schemas.ts";
import { V03_ASSESSMENTS, V03_QUESTIONS } from "../src/content/v03/questions.ts";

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

// Validation Zod stricte de toutes les questions avant insertion
for (const q of V03_QUESTIONS) {
  questionSeedSchema.parse(q);
}
console.log(`✓ Validation Zod réussie pour ${V03_QUESTIONS.length} questions.`);

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

const [{ data: modules }, { data: segments }] = await Promise.all([
  supabase.from("modules").select("id, code"),
  supabase.from("segments").select("id, code"),
]);

const moduleIdByCode = new Map((modules ?? []).map((m) => [m.code, m.id]));
const segmentIdByCode = new Map((segments ?? []).map((s) => [s.code, s.id]));

// 1. Créer une banque de questions par module
const bankIdByModule = new Map<string, string>();
for (const modCode of ["QHSSE-101", "QHSSE-102", "QHSSE-103"]) {
  const modId = moduleIdByCode.get(modCode);
  if (!modId) throw new Error(`Module introuvable : ${modCode}`);
  const { data: bank, error } = await supabase
    .from("question_banks")
    .upsert(
      {
        code: `BANK-${modCode}`,
        module_id: modId,
        title: `Banque de questions — ${modCode}`,
        description: `Questions objectives vérifiées et sourcées pour ${modCode}.`,
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  if (error) throw error;
  bankIdByModule.set(modCode, bank.id);
}

// 2. Upsert questions, versions publiques et clés de correction séparées
const questionIdByCode = new Map<string, string>();
for (const q of V03_QUESTIONS) {
  const bankId = bankIdByModule.get(q.moduleCode);
  const segId = segmentIdByCode.get(q.segmentCode) ?? null;
  if (!bankId) throw new Error(`Banque introuvable pour ${q.moduleCode}`);

  const { data: qRow, error: qErr } = await supabase
    .from("questions")
    .upsert(
      {
        bank_id: bankId,
        segment_id: segId,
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
  questionIdByCode.set(q.code, qRow.id);

  const { data: qvRow, error: qvErr } = await supabase
    .from("question_versions")
    .upsert(
      {
        question_id: qRow.id,
        version: 1,
        prompt: q.prompt,
        payload: q.payload,
      },
      { onConflict: "question_id,version" },
    )
    .select("id")
    .single();
  if (qvErr) throw qvErr;

  const { error: keyErr } = await supabase.from("question_answer_keys").upsert(
    {
      question_version_id: qvRow.id,
      correct_answer: q.correctAnswer,
      tolerance: q.tolerance,
      explanation: q.explanation,
    },
    { onConflict: "question_version_id" },
  );
  if (keyErr) throw keyErr;
}
console.log(`✓ ${questionIdByCode.size} questions + clés de correction sécurisées synchronisées.`);

// 3. Upsert évaluations et liaisons assessment_questions
for (const assess of V03_ASSESSMENTS) {
  const modId = moduleIdByCode.get(assess.moduleCode);
  const segId = assess.segmentCode ? (segmentIdByCode.get(assess.segmentCode) ?? null) : null;
  if (!modId) throw new Error(`Module introuvable : ${assess.moduleCode}`);

  const { data: aRow, error: aErr } = await supabase
    .from("assessments")
    .upsert(
      {
        code: assess.code,
        scope: assess.scope,
        module_id: modId,
        segment_id: segId,
        title: assess.title,
        description: assess.description,
        question_count: assess.questionCount,
        time_limit_minutes: assess.timeLimitMinutes,
        pass_threshold: assess.passThreshold,
        status: "published",
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  if (aErr) throw aErr;

  for (const qCode of assess.questionCodes) {
    const qId = questionIdByCode.get(qCode);
    if (!qId) throw new Error(`Question introuvable : ${qCode}`);
    await supabase
      .from("assessment_questions")
      .upsert({ assessment_id: aRow.id, question_id: qId }, { onConflict: "assessment_id,question_id" });
  }
}

console.log(`✓ Seed V0.3 terminé : ${V03_ASSESSMENTS.length} évaluations opérationnelles publiées.`);
