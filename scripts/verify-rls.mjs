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
  console.error("Variables Supabase manquantes.");
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const suffix = Date.now();
const emailA = `rls-v05-a-${suffix}@example.com`;
const emailB = `rls-v05-b-${suffix}@example.com`;
const password = "RlsTestPassword2026!";

let idA;
let idB;

function assert(cond, msg) {
  if (!cond) throw new Error(`ÉCHEC ASSERTION : ${msg}`);
  console.log(`✓ ${msg}`);
}

try {
  const { data: uA } = await admin.auth.admin.createUser({ email: emailA, password, email_confirm: true });
  const { data: uB } = await admin.auth.admin.createUser({ email: emailB, password, email_confirm: true });
  idA = uA.user.id;
  idB = uB.user.id;

  const clientA = createClient(url, anonKey, { auth: { persistSession: false } });
  const clientB = createClient(url, anonKey, { auth: { persistSession: false } });
  await clientA.auth.signInWithPassword({ email: emailA, password });
  await clientB.auth.signInWithPassword({ email: emailB, password });

  // 1. A peut lire le corpus RAG vérifié et les flashcards
  const { data: rag } = await clientA.from("document_embeddings").select("chunk_code").limit(5);
  assert((rag ?? []).length === 5, "RAG V0.5 : corpus vérifié lisible par un apprenant");

  const { data: cards } = await clientA.from("flashcards").select("id").limit(1);
  assert((cards ?? []).length === 1, "SM-2 V0.5 : flashcards lisibles par un apprenant");

  // 2. B crée une conversation IA privée + un planning SM-2 privé
  const { data: convB } = await clientB
    .from("ai_conversations")
    .insert({ user_id: idB, title: "Conversation secrète B" })
    .select("id")
    .single();
  await clientB.from("ai_messages").insert({
    conversation_id: convB.id,
    role: "user",
    content: "Question privée de B",
  });
  await clientB.from("revision_schedules").insert({
    user_id: idB,
    flashcard_id: cards[0].id,
    interval_days: 6,
    repetitions: 2,
  });

  // 3. A ne peut PAS lire les conversations, messages ni plannings SM-2 de B
  const { data: aSeesConvB } = await clientA.from("ai_conversations").select("*").eq("id", convB.id);
  assert((aSeesConvB ?? []).length === 0, "RLS V0.5 : A ne peut pas lire les conversations IA de B");

  const { data: aSeesMsgB } = await clientA.from("ai_messages").select("*").eq("conversation_id", convB.id);
  assert((aSeesMsgB ?? []).length === 0, "RLS V0.5 : A ne peut pas lire les messages IA de B");

  const { data: aSeesSchedB } = await clientA.from("revision_schedules").select("*").eq("user_id", idB);
  assert((aSeesSchedB ?? []).length === 0, "RLS V0.5 : A ne peut pas lire les révisions SM-2 de B");

  // 4. A ne peut PAS modifier ai_provider_settings
  const { data: tampered } = await clientA
    .from("ai_provider_settings")
    .update({ daily_requests_per_user: 500 })
    .eq("id", "default")
    .select("id");
  assert((tampered ?? []).length === 0, "SÉCURITÉ V0.5 : un apprenant ne peut pas modifier les quotas IA");

  console.log("\nTOUS LES TESTS SÉCURITÉ & RLS V0.5 ONT RÉUSSI (6/6).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
  if (idB) await admin.auth.admin.deleteUser(idB);
}
