import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPublicSupabaseEnv } from "@/lib/env";

export type AppRole = "learner" | "admin" | "super_admin";

export interface UserProfile {
  id: string;
  full_name: string | null;
  display_name: string | null;
  locale: "fr" | "en";
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SessionContext {
  userId: string;
  email: string;
  emailConfirmed: boolean;
  profile: UserProfile | null;
  roles: AppRole[];
}

export async function getSessionContext(): Promise<SessionContext | null> {
  if (!getPublicSupabaseEnv()) return null;
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const [{ data: profile }, { data: rolesRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, display_name, locale, onboarding_completed_at, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle<UserProfile>(),
    supabase.from("user_roles").select("role_code").eq("user_id", user.id),
  ]);

  const roles = (rolesRows ?? []).map((r) => r.role_code as AppRole);

  return {
    userId: user.id,
    email: user.email ?? "",
    emailConfirmed: Boolean(user.email_confirmed_at),
    profile: profile ?? null,
    roles,
  };
}

export function hasRole(roles: readonly AppRole[], role: AppRole): boolean {
  return roles.includes(role);
}

export function isAdminRole(roles: readonly AppRole[]): boolean {
  return roles.includes("admin") || roles.includes("super_admin");
}

export async function requireAuthenticatedUser(options?: {
  allowUnboarded?: boolean;
}): Promise<SessionContext> {
  const ctx = await getSessionContext();
  if (!ctx) redirect("/connexion");
  if (!ctx.emailConfirmed) redirect("/verification-email");
  if (!options?.allowUnboarded && !ctx.profile?.onboarding_completed_at) {
    redirect("/espace/accueil");
  }
  return ctx;
}

export async function requireAdminUser(): Promise<SessionContext> {
  const ctx = await requireAuthenticatedUser({ allowUnboarded: true });
  if (!isAdminRole(ctx.roles)) redirect("/espace");
  return ctx;
}
