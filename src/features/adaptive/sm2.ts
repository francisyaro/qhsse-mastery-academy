/**
 * Algorithme SM-2 de répétition espacée (qualité de rappel q ∈ [0..5]).
 * q < 3 : échec -> reprise à 1 jour.
 * q >= 3 : progression 1 j -> 6 j -> intervalle * facteur de facilité.
 */
export interface Sm2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
}

export function computeNextSm2(current: Sm2State, quality: number): Sm2State {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let { easeFactor, intervalDays, repetitions } = current;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));

  return { easeFactor, intervalDays, repetitions };
}
