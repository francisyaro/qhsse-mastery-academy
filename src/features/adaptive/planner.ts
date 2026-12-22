export interface StudyPlanInput {
  totalPlanHours: number;
  completedHours: number;
  weeklyHours: number;
  studyDaysPerWeek?: number;
}

export interface StudyPlanOutput {
  remainingHours: number;
  estimatedWeeks: number;
  dailyTargetHours: number;
  weeklyNewLearningHours: number;
  weeklyRevisionHours: number;
  consolidationWeeks: number;
  totalWeeksWithConsolidation: number;
  estimatedCompletionDate: string;
}

/**
 * Planificateur indicatif (ex. 2 400 h à 38 h/semaine).
 * Réserve ~20 % de la charge hebdomadaire aux révisions (répétition espacée / examens blancs)
 * et ajoute 1 semaine de consolidation toutes les 8 semaines.
 * Rappel : la progression réelle dépend toujours de la maîtrise, jamais du calendrier.
 */
export function computePersonalStudyPlan(
  input: StudyPlanInput,
  referenceDate = new Date(),
): StudyPlanOutput {
  const remainingHours = Math.max(0, Number((input.totalPlanHours - input.completedHours).toFixed(1)));
  const weeklyHours = Math.max(1, input.weeklyHours);
  const days = Math.max(1, Math.min(7, input.studyDaysPerWeek ?? 5));

  const weeklyRevisionHours = Number((weeklyHours * 0.2).toFixed(1));
  const weeklyNewLearningHours = Number((weeklyHours - weeklyRevisionHours).toFixed(1));
  const dailyTargetHours = Number((weeklyHours / days).toFixed(1));

  const estimatedWeeks = remainingHours > 0 ? Math.ceil(remainingHours / weeklyHours) : 0;
  const consolidationWeeks = Math.floor(estimatedWeeks / 8);
  const totalWeeksWithConsolidation = estimatedWeeks + consolidationWeeks;

  const end = new Date(referenceDate.getTime() + totalWeeksWithConsolidation * 7 * 24 * 60 * 60 * 1000);

  return {
    remainingHours,
    estimatedWeeks,
    dailyTargetHours,
    weeklyNewLearningHours,
    weeklyRevisionHours,
    consolidationWeeks,
    totalWeeksWithConsolidation,
    estimatedCompletionDate: end.toISOString().slice(0, 10),
  };
}
