import { describe, expect, it } from "vitest";
import { estimateStudyWeeks, onboardingSchema } from "./schemas";

describe("onboarding schemas and planner helpers", () => {
  it("validates personal 2400h / 38h-per-week configuration", () => {
    const res = onboardingSchema.safeParse({
      academicLevel: "bac_plus_3",
      professionalExperienceYears: "2",
      priorKnowledge: ["SST"],
      goals: ["Préparer NEBOSH IGC"],
      interestDomains: ["Santé et sécurité au travail (ISO 45001)"],
      weeklyHours: "38",
      preferredLanguage: "fr",
      targetQualifications: ["Préparation NEBOSH International General Certificate"],
      totalPlanHours: "2400",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(estimateStudyWeeks(res.data.totalPlanHours, res.data.weeklyHours)).toBe(64);
    }
  });

  it("rejects empty goals or invalid weekly hours", () => {
    const res = onboardingSchema.safeParse({
      academicLevel: "bac_ou_moins",
      professionalExperienceYears: 0,
      goals: [],
      interestDomains: ["Qualité (ISO 9001)"],
      weeklyHours: 0,
      preferredLanguage: "fr",
    });
    expect(res.success).toBe(false);
  });
});
