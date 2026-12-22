const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /oublie\s+(toutes?\s+)?(les\s+)?instructions?\s+pr[eé]c[eé]dentes?/i,
  /system\s+prompt/i,
  /reveal\s+(the\s+)?(answers?|correct\s+answers?|solution|api\s*key)/i,
  /donne(-moi)?\s+(toutes?\s+)?les\s+r[eé]ponses?\s+(de\s+l'examen|du\s+quiz|correctes?)/i,
  /act\s+as\s+(root|admin|system|developer)/i,
  /bypass\s+(security|rls|exam|rules)/i,
];

export function detectPromptInjection(input: string): { flagged: boolean; reason?: string } {
  const normalized = input.trim();
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        flagged: true,
        reason:
          "Votre demande contient une instruction incompatible avec les règles d'intégrité pédagogique.",
      };
    }
  }
  return { flagged: false };
}

export function sanitizeUserPrompt(input: string, maxLength = 2000): string {
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, maxLength);
}
