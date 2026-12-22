import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requirePublicSupabaseEnv } from "@/lib/env";

/** Client service_role : contourne la RLS. Serveur uniquement, usage strictement limité. */
export function createAdminClient() {
  const { url } = requirePublicSupabaseEnv();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante (serveur).");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
