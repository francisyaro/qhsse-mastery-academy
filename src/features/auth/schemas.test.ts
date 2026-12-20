import { describe, expect, it } from "vitest";
import { deleteAccountSchema, passwordSchema, signUpSchema } from "./schemas";

describe("auth validation schemas", () => {
  it("enforces strong passwords", () => {
    expect(passwordSchema.safeParse("short1A").success).toBe(false);
    expect(passwordSchema.safeParse("lowercase1234").success).toBe(false);
    expect(passwordSchema.safeParse("UPPERCASE1234").success).toBe(false);
    expect(passwordSchema.safeParse("NoDigitsHere").success).toBe(false);
    expect(passwordSchema.safeParse("SecuriteQhsse2026").success).toBe(true);
  });

  it("rejects mismatched confirmation passwords and missing terms", () => {
    const mismatch = signUpSchema.safeParse({
      fullName: "Francis Yaro",
      email: "Test@Example.com",
      password: "SecuriteQhsse2026",
      confirmPassword: "AutrePassword2026",
      acceptTerms: true,
    });
    expect(mismatch.success).toBe(false);

    const noTerms = signUpSchema.safeParse({
      fullName: "Francis Yaro",
      email: "Test@Example.com",
      password: "SecuriteQhsse2026",
      confirmPassword: "SecuriteQhsse2026",
      acceptTerms: false,
    });
    expect(noTerms.success).toBe(false);
  });

  it("normalizes email to lowercase on valid sign-up", () => {
    const res = signUpSchema.safeParse({
      fullName: "Francis Yaro",
      email: "  Test@Example.COM ",
      password: "SecuriteQhsse2026",
      confirmPassword: "SecuriteQhsse2026",
      acceptTerms: true,
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("test@example.com");
    }
  });

  it("requires exact SUPPRIMER confirmation for account deletion", () => {
    expect(deleteAccountSchema.safeParse({ confirmation: "supprimer" }).success).toBe(false);
    expect(deleteAccountSchema.safeParse({ confirmation: "SUPPRIMER" }).success).toBe(true);
  });
});
