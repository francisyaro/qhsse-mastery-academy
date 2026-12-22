export function computeRiskCriticality(probability: number, severity: number) {
  const score = probability * severity;
  const level =
    score >= 12 ? "critique" : score >= 6 ? "eleve" : severity === 4 ? "vigilance_majeure" : "faible";
  return { score, level };
}

export function computeExposureIndex(
  measurements: { concentration: number; vlep: number }[],
): { totalIndex: number; exceedsLimit: boolean } {
  const total = measurements.reduce((acc, m) => {
    if (m.vlep <= 0) return acc;
    return acc + m.concentration / m.vlep;
  }, 0);
  const rounded = Math.round(total * 1000) / 1000;
  return { totalIndex: rounded, exceedsLimit: rounded > 1 };
}

export function computeSafetyRates(
  accidentsWithLeave: number,
  lostDays: number,
  workedHours: number,
): { tf: number; tg: number } {
  if (workedHours <= 0) return { tf: 0, tg: 0 };
  const tf = Math.round(((accidentsWithLeave * 1_000_000) / workedHours) * 100) / 100;
  const tg = Math.round(((lostDays * 1_000) / workedHours) * 100) / 100;
  return { tf, tg };
}

export function computeAmdecIpr(g: number, o: number, d: number): number {
  return Math.max(0, g * o * d);
}
