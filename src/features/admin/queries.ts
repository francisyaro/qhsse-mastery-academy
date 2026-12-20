import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/auth/session";

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  email_confirmed_at: string | null;
  last_sign_in_at: string | null;
  onboarding_completed_at: string | null;
  roles: AppRole[];
}

export interface AuditLogRow {
  id: number;
  actor_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export async function listAdminUsers(): Promise<AdminUserRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_users");
  if (error || !data) return [];
  return data as AdminUserRow[];
}

export async function listAuditLogs(limit = 50): Promise<AuditLogRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("audit_logs")
    .select("id, actor_id, action, target_type, target_id, metadata, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data as AuditLogRow[];
}

export async function listSystemSettings() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("system_settings")
    .select("key, value, description, updated_at")
    .order("key");
  return data ?? [];
}
