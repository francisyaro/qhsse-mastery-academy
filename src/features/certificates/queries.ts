import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getPublicSupabaseEnv } from "@/lib/env";

export interface CertificateRow {
  id: string;
  user_id: string;
  scope_type: "module" | "level";
  module_id: string | null;
  scope_title: string;
  learner_name: string;
  public_code: string;
  competencies_snapshot: { code: string; title: string; nature: string }[];
  score_ratio: number;
  show_learner_name_publicly: boolean;
  status: "active" | "revoked";
  issued_at: string;
}

export interface EligibleModuleForCertificate {
  moduleId: string;
  moduleCode: string;
  moduleTitle: string;
  bestScoreRatio: number;
  alreadyIssued: boolean;
}

export interface PublicVerificationResult {
  found: boolean;
  public_code?: string;
  status?: "active" | "revoked";
  scope_title?: string;
  issued_at?: string;
  learner_name?: string | null;
  competencies?: { code: string; title: string; nature: string }[];
  revoked_at?: string | null;
  revocation_reason?: string | null;
  issuer?: string;
  disclaimer?: string;
}

export async function verifyCertificatePublicly(
  publicCode: string,
): Promise<PublicVerificationResult> {
  if (!getPublicSupabaseEnv()) return { found: false };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_certificate_public", {
    p_public_code: publicCode,
  });
  if (error || !data) return { found: false };
  return data as PublicVerificationResult;
}

export async function listLearnerCertificatesAndEligibility(userId: string) {
  const supabase = await createClient();

  const [{ data: certs }, { data: passedExamAttempts }] = await Promise.all([
    supabase
      .from("certificates")
      .select(
        "id, user_id, scope_type, module_id, scope_title, learner_name, public_code, competencies_snapshot, score_ratio, show_learner_name_publicly, status, issued_at",
      )
      .eq("user_id", userId)
      .order("issued_at", { ascending: false }),
    supabase
      .from("assessment_attempts")
      .select("assessment_id, score_ratio")
      .eq("user_id", userId)
      .eq("status", "submitted")
      .eq("passed", true),
  ]);

  const certificates = (certs ?? []).map((c) => ({
    ...c,
    score_ratio: Number(c.score_ratio),
    competencies_snapshot: (c.competencies_snapshot ?? []) as {
      code: string;
      title: string;
      nature: string;
    }[],
  })) as CertificateRow[];

  const activeCertModuleIds = new Set(
    certificates.filter((c) => c.status === "active" && c.module_id).map((c) => c.module_id!),
  );

  const assessIds = [...new Set((passedExamAttempts ?? []).map((a) => a.assessment_id))];
  const { data: moduleExams } =
    assessIds.length > 0
      ? await supabase
          .from("assessments")
          .select("id, module_id")
          .in("id", assessIds)
          .eq("scope", "module")
      : { data: [] };

  const bestByModule = new Map<string, number>();
  for (const exam of moduleExams ?? []) {
    for (const att of passedExamAttempts ?? []) {
      if (att.assessment_id === exam.id && att.score_ratio !== null) {
        const r = Number(att.score_ratio);
        bestByModule.set(exam.module_id, Math.max(bestByModule.get(exam.module_id) ?? 0, r));
      }
    }
  }

  const eligibleModIds = [...bestByModule.keys()];
  const { data: mods } =
    eligibleModIds.length > 0
      ? await supabase.from("modules").select("id, code, title").in("id", eligibleModIds)
      : { data: [] };

  const eligibleModules: EligibleModuleForCertificate[] = (mods ?? []).map((m) => ({
    moduleId: m.id,
    moduleCode: m.code,
    moduleTitle: m.title,
    bestScoreRatio: bestByModule.get(m.id) ?? 0,
    alreadyIssued: activeCertModuleIds.has(m.id),
  }));

  // Éligibilité au certificat de Niveau 1 (après réussite de EXAM-N1-FINAL)
  const { data: levelExams } =
    assessIds.length > 0
      ? await supabase
          .from("assessments")
          .select("id, level_id")
          .in("id", assessIds)
          .eq("scope", "level")
      : { data: [] };

  const eligibleLevelIds = [
    ...new Set((levelExams ?? []).map((e) => e.level_id).filter((id): id is string => Boolean(id))),
  ];
  const { data: levels } =
    eligibleLevelIds.length > 0
      ? await supabase.from("academic_levels").select("id, code, title").in("id", eligibleLevelIds)
      : { data: [] };

  const activeLevelCert = certificates.some((c) => c.status === "active" && c.scope_type === "level");
  const eligibleLevels = (levels ?? []).map((l) => ({
    levelId: l.id,
    levelCode: l.code,
    levelTitle: l.title,
    alreadyIssued: activeLevelCert,
  }));

  return { certificates, eligibleModules, eligibleLevels };
}

export async function getLearnerCompetencyPassport(userId: string) {
  const supabase = await createClient();

  const [{ data: comps }, { data: learnerComps }, { data: modComps }, { data: mods }] =
    await Promise.all([
      supabase
        .from("competencies")
        .select("id, code, title, description, domain, nature, is_critical")
        .order("code"),
      supabase
        .from("learner_competencies")
        .select("competency_id, mastery_ratio, status, validated_at")
        .eq("user_id", userId),
      supabase.from("module_competencies").select("module_id, competency_id"),
      supabase.from("modules").select("id, code, title").eq("status", "published"),
    ]);

  const lcById = new Map((learnerComps ?? []).map((lc) => [lc.competency_id, lc]));
  const modById = new Map((mods ?? []).map((m) => [m.id, m]));
  const modByComp = new Map<string, { code: string; title: string }>();
  for (const mc of modComps ?? []) {
    const m = modById.get(mc.module_id);
    if (m) modByComp.set(mc.competency_id, m);
  }

  const items = (comps ?? []).map((c) => {
    const lc = lcById.get(c.id);
    const mod = modByComp.get(c.id);
    return {
      ...c,
      moduleCode: mod?.code ?? "",
      moduleTitle: mod?.title ?? "",
      masteryRatio: lc ? Number(lc.mastery_ratio) : 0,
      status: (lc?.status ?? "not_started") as "not_started" | "in_progress" | "validated",
      validatedAt: lc?.validated_at ?? null,
    };
  });

  return items;
}

export async function listAllCertificatesAdmin(): Promise<CertificateRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("certificates")
    .select(
      "id, user_id, scope_type, module_id, scope_title, learner_name, public_code, competencies_snapshot, score_ratio, show_learner_name_publicly, status, issued_at",
    )
    .order("issued_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((c) => ({
    ...c,
    score_ratio: Number(c.score_ratio),
    competencies_snapshot: (c.competencies_snapshot ?? []) as {
      code: string;
      title: string;
      nature: string;
    }[],
  })) as CertificateRow[];
}
