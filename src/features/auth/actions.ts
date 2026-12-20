"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPublicSupabaseEnv, isGoogleAuthEnabled } from "@/lib/env";
import { safeNextPath } from "@/lib/routes";
import {
  deleteAccountSchema,
  forgotPasswordSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "./schemas";

export interface ActionResult {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
}

async function getSiteOrigin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function signUpAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  if (!getPublicSupabaseEnv()) {
    return { error: "Le service d'authentification n'est pas encore configuré." };
  }

  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    acceptTerms: formData.get("acceptTerms") === "on",
  });

  if (!parsed.success) {
    return {
      error: "Veuillez corriger les champs indiqués.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const origin = await getSiteOrigin();

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/espace/accueil`,
      data: { full_name: parsed.data.fullName },
    },
  });

  if (error) {
    return { error: "Impossible de créer le compte. Vérifiez vos informations ou réessayez." };
  }

  redirect("/verification-email");
}

export async function signInAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  if (!getPublicSupabaseEnv()) {
    return { error: "Le service d'authentification n'est pas encore configuré." };
  }

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ? String(formData.get("next")) : undefined,
  });

  if (!parsed.success) {
    return {
      error: "Veuillez vérifier vos identifiants.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "Adresse électronique ou mot de passe incorrect, ou compte non vérifié." };
  }

  await supabase.rpc("log_audit_event", {
    p_action: "auth.sign_in",
    p_target_type: "user",
    p_target_id: data.user.id,
  });

  const target = safeNextPath(parsed.data.next, "/espace");
  redirect(target);
}

export async function signOutAction(): Promise<void> {
  if (getPublicSupabaseEnv()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.rpc("log_audit_event", {
        p_action: "auth.sign_out",
        p_target_type: "user",
        p_target_id: user.id,
      });
    }
    await supabase.auth.signOut();
  }
  redirect("/connexion");
}

export async function requestPasswordResetAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  if (!getPublicSupabaseEnv()) {
    return { error: "Le service d'authentification n'est pas encore configuré." };
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      error: "Adresse électronique invalide.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const origin = await getSiteOrigin();

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reinitialiser-mot-de-passe`,
  });

  // Réponse volontairement neutre pour ne pas révéler l'existence d'un compte.
  return {
    success:
      "Si un compte correspond à cette adresse, un lien de réinitialisation vient de vous être envoyé.",
  };
}

export async function updatePasswordAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  if (!getPublicSupabaseEnv()) {
    return { error: "Le service d'authentification n'est pas encore configuré." };
  }

  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      error: "Le mot de passe ne respecte pas les règles de sécurité.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Session expirée. Veuillez relancer une demande de réinitialisation." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { error: "Impossible de mettre à jour le mot de passe." };
  }

  await supabase.rpc("log_audit_event", {
    p_action: "auth.password_reset",
    p_target_type: "user",
    p_target_id: user.id,
  });

  redirect("/espace");
}

export async function signInWithGoogleAction(): Promise<void> {
  if (!isGoogleAuthEnabled() || !getPublicSupabaseEnv()) {
    redirect("/connexion");
  }
  const supabase = await createClient();
  const origin = await getSiteOrigin();
  const { data } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=/espace`,
    },
  });
  if (data.url) redirect(data.url);
  redirect("/connexion");
}

export async function deleteAccountAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  if (!getPublicSupabaseEnv() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { error: "La suppression de compte n'est pas disponible sur cet environnement." };
  }

  const parsed = deleteAccountSchema.safeParse({
    confirmation: formData.get("confirmation"),
  });

  if (!parsed.success) {
    return {
      error: "Saisissez exactement SUPPRIMER pour confirmer.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion");

  const admin = createAdminClient();
  await admin.from("audit_logs").insert({
    actor_id: null,
    action: "auth.account_deleted",
    target_type: "user",
    target_id: user.id,
    metadata: { self_service: true },
  });

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return { error: "La suppression du compte a échoué. Contactez l'administrateur." };
  }

  await supabase.auth.signOut();
  redirect("/?compte=supprime");
}
