export const PROTECTED_PREFIXES = ["/espace", "/admin"] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** N'accepte que des chemins internes pour éviter les redirections ouvertes. */
export function safeNextPath(next: string | null | undefined, fallback = "/espace"): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
