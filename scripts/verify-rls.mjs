import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

// Charge .env.local sans dépendance externe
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
const suffix = Date.now();
const emailA = `rls-test-a-${suffix}@example.com`;
const emailB = `rls-test-b-${suffix}@example.com`;
const password = "RlsTestPassword2026!";

let idA;
let idB;

function assert(cond, msg) {
  if (!cond) throw new Error(`ÉCHEC ASSERTION : ${msg}`);
  console.log(`✓ ${msg}`);
}

try {
  const { data: uA, error: eA } = await admin.auth.admin.createUser({
    email: emailA,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Test User A" },
  });
  if (eA || !uA.user) throw eA;
  idA = uA.user.id;

  const { data: uB, error: eB } = await admin.auth.admin.createUser({
    email: emailB,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Test User B" },
  });
  if (eB || !uB.user) throw eB;
  idB = uB.user.id;

  // Insérer des préférences pour B via admin
  const { error: prefBErr } = await admin.from("learner_preferences").insert({
    user_id: idB,
    academic_level: "bac_plus_3",
    weekly_hours: 20,
    goals: ["Secret B"],
    interest_domains: ["Qualité (ISO 9001)"],
  });
  assert(!prefBErr, "Préférences de B initialisées");

  // Connexion en tant que A (clé publique anon)
  const clientA = createClient(url, anonKey, { auth: { persistSession: false } });
  const { error: signInErr } = await clientA.auth.signInWithPassword({ email: emailA, password });
  assert(!signInErr, "Connexion utilisateur A réussie");

  // 1. A lit son propre profil + rôle learner créé par trigger
  const { data: selfProfile } = await clientA.from("profiles").select("id, full_name").eq("id", idA);
  assert(selfProfile?.length === 1 && selfProfile[0].full_name === "Test User A", "Trigger handle_new_user : profil A créé et lisible par A");

  const { data: selfRoles } = await clientA.from("user_roles").select("role_code").eq("user_id", idA);
  assert(selfRoles?.length === 1 && selfRoles[0].role_code === "learner", "Rôle learner attribué automatiquement à A");

  // 2. A ne peut PAS lire le profil ni les préférences de B
  const { data: otherProfile } = await clientA.from("profiles").select("*").eq("id", idB);
  assert((otherProfile ?? []).length === 0, "Isolation RLS : A ne peut pas lire le profil de B");

  const { data: otherPrefs } = await clientA.from("learner_preferences").select("*").eq("user_id", idB);
  assert((otherPrefs ?? []).length === 0, "Isolation RLS : A ne peut pas lire les préférences de B");

  // 3. A ne peut PAS s'auto-attribuer admin ni appeler grant_role / admin_list_users
  const { error: directRoleErr } = await clientA
    .from("user_roles")
    .insert({ user_id: idA, role_code: "admin" });
  assert(Boolean(directRoleErr), "Escalade bloquée : insert direct dans user_roles refusé");

  const { error: grantErr } = await clientA.rpc("grant_role", { p_user_id: idA, p_role: "admin" });
  assert(Boolean(grantErr), "Escalade bloquée : grant_role refusé à un apprenant");

  const { error: adminListErr } = await clientA.rpc("admin_list_users");
  assert(Boolean(adminListErr), "Protection admin : admin_list_users refusé à un apprenant");

  // 4. A ne peut PAS lire audit_logs
  const { data: logsA } = await clientA.from("audit_logs").select("*");
  assert((logsA ?? []).length === 0, "Isolation RLS : audit_logs illisible par un apprenant");

  console.log("\nTOUS LES TESTS RLS ET SÉCURITÉ ONT RÉUSSI (9/9).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
  if (idB) await admin.auth.admin.deleteUser(idB);
}
