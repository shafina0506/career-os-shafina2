import type {DailyTask, RoadmapMilestone} from '../types';

/**
 * Computed progress metrics for any checklist or multi-step workflow.
 */
export interface ProgressSummary {
  completedCount: number;
  totalCount: number;
  percentage: number;
}

/**
 * Extended progress metrics for learning roadmaps including hours tracked.
 */
export interface RoadmapProgressSummary extends ProgressSummary {
  completedHours: number;
  totalHours: number;
}

/**
 * Calculates percentage progress safely without dividing by zero.
 *
 * @param completed - Number of completed items.
 * @param total - Total number of items.
 * @returns Rounded percentage between 0 and 100.
 */
export function calculatePercentage(completed: number, total: number): number {
  if (total <= 0 || completed <= 0) {
    return 0;
  }
  const bounded = Math.min(completed, total);
  return Math.round((bounded / total) * 100);
}

/**
 * Computes assessment completion progress from recorded question answers.
 *
 * @param answers - Map of question IDs to selected option IDs.
 * @param totalQuestions - Total number of questions in the assessment.
 * @returns Progress summary with answered count and percentage.
 */
export function calculateAssessmentProgress(
  answers: Record<string, string>,
  totalQuestions: number,
): ProgressSummary {
  const answeredCount = Object.values(answers).filter((val) => val.trim().length > 0).length;
  return {
    completedCount: Math.min(answeredCount, totalQuestions),
    totalCount: totalQuestions,
    percentage: calculatePercentage(answeredCount, totalQuestions),
  };
}

/**
 * Computes milestone completion counts, hours, and percentage for a learning roadmap.
 *
 * @param milestones - List of roadmap milestones.
 * @returns Detailed roadmap progress summary.
 */
export function calculateRoadmapProgress(milestones: RoadmapMilestone[]): RoadmapProgressSummary {
  const totalCount = milestones.length;
  let completedCount = 0;
  let completedHours = 0;
  let totalHours = 0;

  for (const milestone of milestones) {
    const hours = Math.max(0, milestone.estimatedHours);
    totalHours += hours;
    if (milestone.completed) {
      completedCount += 1;
      completedHours += hours;
    }
  }

  return {
    completedCount,
    totalCount,
    completedHours,
    totalHours,
    percentage: calculatePercentage(completedCount, totalCount),
  };
}

/**
 * Computes completion summary for daily study tasks.
 *
 * @param tasks - Array of daily tasks.
 * @returns Progress summary for daily tasks.
 */
export function calculateDailyTasksProgress(tasks: DailyTask[]): ProgressSummary {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;

  return {
    completedCount,
    totalCount,
    percentage: calculatePercentage(completedCount, totalCount),
  };
}
