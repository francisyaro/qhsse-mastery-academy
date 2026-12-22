import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { QuestionType, RemediationItem } from "./schemas";

export interface AssessmentSummaryItem {
  id: string;
  code: string;
  scope: "segment" | "chapter" | "module" | "semester" | "level";
  module_id: string | null;
  segment_id: string | null;
  title: string;
  description: string;
  question_count: number;
  time_limit_minutes: number | null;
  pass_threshold: number;
  bestScoreRatio: number | null;
  passed: boolean;
  attemptsCount: number;
}

export interface AttemptHistoryItem {
  id: string;
  assessment_id: string;
  assessment_code: string;
  assessment_title: string;
  module_code: string;
  attempt_number: number;
  status: "in_progress" | "submitted" | "expired";
  started_at: string;
  submitted_at: string | null;
  score_raw: number | null;
  score_max: number | null;
  score_ratio: number | null;
  passed: boolean | null;
}

export interface PublicAttemptQuestion {
  versionId: string;
  code: string;
  questionType: QuestionType;
  objectiveCode: string;
  bloomLevel: number;
  difficulty: number;
  points: number;
  prompt: string;
  payload: Record<string, unknown>;
}

export interface GradedAnswerItem {
  questionVersionId: string;
  code: string;
  questionType: QuestionType;
  prompt: string;
  submittedAnswer: unknown;
  referenceAnswer: unknown;
  isCorrect: boolean;
  pointsAwarded: number;
  pointsMax: number;
  explanation: string;
  objectiveCode: string;
  sourceCode: string | null;
}

export async function listAssessmentsForModule(
  moduleId: string,
  userId: string,
): Promise<AssessmentSummaryItem[]> {
  const supabase = await createClient();
  const { data: assessments } = await supabase
    .from("assessments")
    .select(
      "id, code, scope, module_id, segment_id, title, description, question_count, time_limit_minutes, pass_threshold",
    )
    .eq("module_id", moduleId)
    .eq("status", "published")
    .order("scope", { ascending: false });

  if (!assessments || assessments.length === 0) return [];

  const ids = assessments.map((a) => a.id);
  const { data: attempts } = await supabase
    .from("assessment_attempts")
    .select("assessment_id, status, score_ratio, passed")
    .eq("user_id", userId)
    .in("assessment_id", ids);

  const byAssess = new Map<string, { best: number | null; passed: boolean; count: number }>();
  for (const att of attempts ?? []) {
    const cur = byAssess.get(att.assessment_id) ?? { best: null, passed: false, count: 0 };
    if (att.status === "submitted") {
      cur.count++;
      if (att.score_ratio !== null) {
        const r = Number(att.score_ratio);
        cur.best = cur.best === null ? r : Math.max(cur.best, r);
      }
      if (att.passed) cur.passed = true;
    }
    byAssess.set(att.assessment_id, cur);
  }

  return assessments.map((a) => {
    const st = byAssess.get(a.id) ?? { best: null, passed: false, count: 0 };
    return {
      ...a,
      pass_threshold: Number(a.pass_threshold),
      bestScoreRatio: st.best,
      passed: st.passed,
      attemptsCount: st.count,
    } as AssessmentSummaryItem;
  });
}

export async function getAssessmentWithHistory(assessmentCode: string, userId: string) {
  const supabase = await createClient();
  const { data: assess } = await supabase
    .from("assessments")
    .select(
      "id, code, scope, module_id, segment_id, title, description, question_count, time_limit_minutes, pass_threshold",
    )
    .eq("code", assessmentCode)
    .eq("status", "published")
    .maybeSingle();

  if (!assess) return null;

  const [{ data: mod }, { data: attempts }] = await Promise.all([
    assess.module_id
      ? supabase.from("modules").select("code, title").eq("id", assess.module_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("assessment_attempts")
      .select("id, attempt_number, status, started_at, expires_at, submitted_at, score_raw, score_max, score_ratio, passed")
      .eq("user_id", userId)
      .eq("assessment_id", assess.id)
      .order("attempt_number", { ascending: false }),
  ]);

  const activeAttempt = (attempts ?? []).find(
    (a) => a.status === "in_progress" && (!a.expires_at || new Date(a.expires_at) > new Date()),
  );

  return {
    assessment: { ...assess, pass_threshold: Number(assess.pass_threshold) },
    moduleCode: mod?.code ?? "N1",
    moduleTitle: mod?.title ?? "Niveau 1 — Fondamentaux QHSSE",
    attempts: attempts ?? [],
    activeAttemptId: activeAttempt?.id ?? null,
  };
}

export async function listLevelTransversalExams(userId: string): Promise<AssessmentSummaryItem[]> {
  const supabase = await createClient();
  const { data: assessments } = await supabase
    .from("assessments")
    .select(
      "id, code, scope, module_id, segment_id, title, description, question_count, time_limit_minutes, pass_threshold",
    )
    .in("scope", ["semester", "level"])
    .eq("status", "published")
    .order("code");

  if (!assessments || assessments.length === 0) return [];

  const ids = assessments.map((a) => a.id);
  const { data: attempts } = await supabase
    .from("assessment_attempts")
    .select("assessment_id, status, score_ratio, passed")
    .eq("user_id", userId)
    .in("assessment_id", ids);

  const byAssess = new Map<string, { best: number | null; passed: boolean; count: number }>();
  for (const att of attempts ?? []) {
    const cur = byAssess.get(att.assessment_id) ?? { best: null, passed: false, count: 0 };
    if (att.status === "submitted") {
      cur.count++;
      if (att.score_ratio !== null) {
        const r = Number(att.score_ratio);
        cur.best = cur.best === null ? r : Math.max(cur.best, r);
      }
      if (att.passed) cur.passed = true;
    }
    byAssess.set(att.assessment_id, cur);
  }

  return assessments.map((a) => {
    const st = byAssess.get(a.id) ?? { best: null, passed: false, count: 0 };
    return {
      ...a,
      pass_threshold: Number(a.pass_threshold),
      bestScoreRatio: st.best,
      passed: st.passed,
      attemptsCount: st.count,
    } as AssessmentSummaryItem;
  });
}

export async function getAttemptView(attemptId: string, userId: string) {
  const supabase = await createClient();
  const { data: att } = await supabase
    .from("assessment_attempts")
    .select(
      "id, user_id, assessment_id, attempt_number, status, question_version_ids, started_at, expires_at, submitted_at, score_raw, score_max, score_ratio, passed, remediation_plan",
    )
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!att) return null;

  const { data: assess } = await supabase
    .from("assessments")
    .select("id, code, title, scope, module_id, pass_threshold, time_limit_minutes")
    .eq("id", att.assessment_id)
    .maybeSingle();

  if (!assess) return null;

  const { data: mod } = assess.module_id
    ? await supabase.from("modules").select("code, title").eq("id", assess.module_id).maybeSingle()
    : { data: null };

  const versionIds = (att.question_version_ids ?? []) as string[];
  const { data: qvRows } =
    versionIds.length > 0
      ? await supabase
          .from("question_versions")
          .select("id, question_id, prompt, payload")
          .in("id", versionIds)
      : { data: [] };

  const questionIds = (qvRows ?? []).map((v) => v.question_id);
  const { data: qRows } =
    questionIds.length > 0
      ? await supabase
          .from("questions")
          .select("id, code, question_type, objective_code, bloom_level, difficulty, points, source_code")
          .in("id", questionIds)
      : { data: [] };

  const qById = new Map((qRows ?? []).map((q) => [q.id, q]));
  const qvById = new Map((qvRows ?? []).map((qv) => [qv.id, qv]));

  const questions: PublicAttemptQuestion[] = versionIds
    .map((vid) => {
      const qv = qvById.get(vid);
      if (!qv) return null;
      const q = qById.get(qv.question_id);
      if (!q) return null;
      return {
        versionId: qv.id,
        code: q.code,
        questionType: q.question_type as QuestionType,
        objectiveCode: q.objective_code,
        bloomLevel: q.bloom_level,
        difficulty: q.difficulty,
        points: Number(q.points),
        prompt: qv.prompt,
        payload: (qv.payload ?? {}) as Record<string, unknown>,
      };
    })
    .filter((x): x is PublicAttemptQuestion => x !== null);

  let gradedAnswers: GradedAnswerItem[] = [];
  if (att.status === "submitted") {
    const { data: ansRows } = await supabase
      .from("assessment_answers")
      .select(
        "question_version_id, submitted_answer, reference_answer, is_correct, points_awarded, points_max, explanation, objective_code",
      )
      .eq("attempt_id", att.id);

    const ansByVid = new Map((ansRows ?? []).map((a) => [a.question_version_id, a]));
    gradedAnswers = questions
      .map((q) => {
        const a = ansByVid.get(q.versionId);
        if (!a) return null;
        const qMeta = qRows?.find((r) => r.code === q.code);
        return {
          questionVersionId: q.versionId,
          code: q.code,
          questionType: q.questionType,
          prompt: q.prompt,
          submittedAnswer: a.submitted_answer,
          referenceAnswer: a.reference_answer,
          isCorrect: a.is_correct,
          pointsAwarded: Number(a.points_awarded),
          pointsMax: Number(a.points_max),
          explanation: a.explanation,
          objectiveCode: a.objective_code,
          sourceCode: qMeta?.source_code ?? null,
        };
      })
      .filter((x): x is GradedAnswerItem => x !== null);
  }

  return {
    attempt: {
      ...att,
      score_raw: att.score_raw !== null ? Number(att.score_raw) : null,
      score_max: att.score_max !== null ? Number(att.score_max) : null,
      score_ratio: att.score_ratio !== null ? Number(att.score_ratio) : null,
      remediation_plan: (att.remediation_plan ?? []) as RemediationItem[],
    },
    assessment: { ...assess, pass_threshold: Number(assess.pass_threshold) },
    moduleCode: mod?.code ?? "N1",
    moduleTitle: mod?.title ?? "Niveau 1 — Fondamentaux QHSSE",
    questions,
    gradedAnswers,
  };
}

export async function listLearnerResults(userId: string) {
  const supabase = await createClient();
  const [{ data: attempts }, { count: masteredCount }] = await Promise.all([
    supabase
      .from("assessment_attempts")
      .select(
        "id, assessment_id, attempt_number, status, started_at, submitted_at, score_raw, score_max, score_ratio, passed",
      )
      .eq("user_id", userId)
      .order("started_at", { ascending: false })
      .limit(50),
    supabase
      .from("learner_progress")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "mastered"),
  ]);

  if (!attempts || attempts.length === 0) {
    return {
      totalSubmitted: 0,
      passedCount: 0,
      averagePercent: null as number | null,
      masteredSegments: masteredCount ?? 0,
      history: [] as AttemptHistoryItem[],
    };
  }

  const assessIds = [...new Set(attempts.map((a) => a.assessment_id))];
  const { data: assessments } = await supabase
    .from("assessments")
    .select("id, code, title, module_id")
    .in("id", assessIds);

  const modIds = [...new Set((assessments ?? []).map((a) => a.module_id))];
  const { data: modules } = await supabase.from("modules").select("id, code").in("id", modIds);

  const assessById = new Map((assessments ?? []).map((a) => [a.id, a]));
  const modCodeById = new Map((modules ?? []).map((m) => [m.id, m.code]));

  const history: AttemptHistoryItem[] = attempts.map((a) => {
    const assess = assessById.get(a.assessment_id);
    return {
      id: a.id,
      assessment_id: a.assessment_id,
      assessment_code: assess?.code ?? "",
      assessment_title: assess?.title ?? "Évaluation",
      module_code: assess ? (modCodeById.get(assess.module_id) ?? "") : "",
      attempt_number: a.attempt_number,
      status: a.status,
      started_at: a.started_at,
      submitted_at: a.submitted_at,
      score_raw: a.score_raw !== null ? Number(a.score_raw) : null,
      score_max: a.score_max !== null ? Number(a.score_max) : null,
      score_ratio: a.score_ratio !== null ? Number(a.score_ratio) : null,
      passed: a.passed,
    };
  });

  const submitted = history.filter((h) => h.status === "submitted");
  const passedCount = submitted.filter((h) => h.passed).length;
  const avg =
    submitted.length > 0
      ? Math.round(
          (submitted.reduce((acc, h) => acc + (h.score_ratio ?? 0), 0) / submitted.length) * 100,
        )
      : null;

  return {
    totalSubmitted: submitted.length,
    passedCount,
    averagePercent: avg,
    masteredSegments: masteredCount ?? 0,
    history,
  };
}
