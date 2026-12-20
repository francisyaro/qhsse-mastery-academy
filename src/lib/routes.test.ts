import { describe, expect, it } from "vitest";
import { isProtectedPath, safeNextPath } from "./routes";

describe("routes security helpers", () => {
  it("identifies protected learner and admin paths", () => {
    expect(isProtectedPath("/espace")).toBe(true);
    expect(isProtectedPath("/espace/profil")).toBe(true);
    expect(isProtectedPath("/admin")).toBe(true);
    expect(isProtectedPath("/admin/utilisateurs")).toBe(true);
  });

  it("allows public and auth paths", () => {
    expect(isProtectedPath("/")).toBe(false);
    expect(isProtectedPath("/catalogue")).toBe(false);
    expect(isProtectedPath("/connexion")).toBe(false);
    expect(isProtectedPath("/espacex")).toBe(false);
  });

  it("prevents open redirects in safeNextPath", () => {
    expect(safeNextPath("/espace/profil")).toBe("/espace/profil");
    expect(safeNextPath("https://evil.example")).toBe("/espace");
    expect(safeNextPath("//evil.example")).toBe("/espace");
    expect(safeNextPath("/\\evil.example")).toBe("/espace");
    expect(safeNextPath(undefined)).toBe("/espace");
  });
});
