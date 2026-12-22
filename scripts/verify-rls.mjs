import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey) {
  console.error("Variables Supabase manquantes dans .env.local");
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const suffix = Date.now();
const emailA = `rls-v04-a-${suffix}@example.com`;
const password = "RlsTestPassword2026!";

let idA;

function assert(cond, msg) {
  if (!cond) throw new Error(`ÉCHEC ASSERTION : ${msg}`);
  console.log(`✓ ${msg}`);
}

try {
  const { data: uA, error: eA } = await admin.auth.admin.createUser({
    email: emailA,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Apprenant Certificat Test" },
  });
  if (eA || !uA.user) throw eA;
  idA = uA.user.id;

  const clientA = createClient(url, anonKey, { auth: { persistSession: false } });
  await clientA.auth.signInWithPassword({ email: emailA, password });

  const { data: mod } = await admin.from("modules").select("id").eq("code", "QHSSE-101").single();
  const { data: exam } = await admin.from("assessments").select("id").eq("code", "EXAM-QHSSE-101").single();

  // 1. Impossible d'émettre un certificat sans avoir réussi l'examen final
  const { error: earlyErr } = await clientA.rpc("issue_module_certificate", {
    p_module_id: mod.id,
    p_show_learner_name: false,
  });
  assert(Boolean(earlyErr), "SÉCURITÉ V0.4 : émission refusée sans examen final réussi");

  // 2. Impossible d'insérer un certificat falsifié directement
  const { error: forgeErr } = await clientA.from("certificates").insert({
    user_id: idA,
    scope_type: "module",
    module_id: mod.id,
    scope_title: "Faux certificat",
    learner_name: "Hacker",
    public_code: `QMA-FAKE-${suffix}`,
    score_ratio: 1,
  });
  assert(Boolean(forgeErr), "SÉCURITÉ V0.4 : insertion directe dans certificates refusée");

  // 3. Passer l'examen EXAM-QHSSE-101 avec 100 % côté serveur (en lisant les clés via admin pour le test)
  const { data: attId } = await clientA.rpc("start_assessment_attempt", { p_assessment_id: exam.id });
  const { data: attRow } = await admin
    .from("assessment_attempts")
    .select("question_version_ids")
    .eq("id", attId)
    .single();
  const { data: keys } = await admin
    .from("question_answer_keys")
    .select("question_version_id, correct_answer")
    .in("question_version_id", attRow.question_version_ids);

  const answersMap = {};
  for (const k of keys ?? []) answersMap[k.question_version_id] = k.correct_answer;

  const { data: graded } = await clientA.rpc("submit_assessment_attempt", {
    p_attempt_id: attId,
    p_answers: answersMap,
  });
  assert(graded?.passed === true, "Examen EXAM-QHSSE-101 réussi côté serveur (100 %)");

  // 4. Émission du certificat + test d'idempotence
  const { data: certId1, error: issueErr1 } = await clientA.rpc("issue_module_certificate", {
    p_module_id: mod.id,
    p_show_learner_name: false,
  });
  assert(!issueErr1 && Boolean(certId1), "Certificat interne émis automatiquement côté serveur");

  const { data: certId2, error: issueErr2 } = await clientA.rpc("issue_module_certificate", {
    p_module_id: mod.id,
    p_show_learner_name: false,
  });
  assert(!issueErr2 && certId1 === certId2, "IDEMPOTENCE V0.4 : second appel retourne le même certificat sans doublon");

  // 5. Vérification publique anonyme (données minimales : nom masqué par défaut)
  const { data: certRow } = await clientA
    .from("certificates")
    .select("public_code")
    .eq("id", certId1)
    .single();

  const { data: pubCheck } = await anon.rpc("verify_certificate_public", {
    p_public_code: certRow.public_code,
  });
  assert(
    pubCheck?.found === true && pubCheck?.status === "active" && pubCheck?.learner_name === null,
    "VÉRIFICATION PUBLIQUE V0.4 : certificat actif vérifié anonymement avec nom masqué par défaut",
  );

  // 6. Un apprenant ne peut pas révoquer un certificat
  const { error: revErr } = await clientA.rpc("revoke_certificate", {
    p_certificate_id: certId1,
    p_reason: "Tentative non autorisée",
  });
  assert(Boolean(revErr), "SÉCURITÉ V0.4 : révocation réservée aux administrateurs");

  console.log("\nTOUS LES TESTS SÉCURITÉ, IDEMPOTENCE & VÉRIFICATION V0.4 ONT RÉUSSI (7/7).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
}
