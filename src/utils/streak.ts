import type {DailyTask, StreakState} from '../types';

/**
 * Formats a Date instance into a local YYYY-MM-DD calendar key.
 *
 * @param date - Date to format (defaults to current date).
 * @returns Calendar date string in YYYY-MM-DD format.
 */
export function formatDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the YYYY-MM-DD key for the calendar day immediately preceding the given date key.
 *
 * @param dateKey - Reference date key in YYYY-MM-DD format.
 * @returns Previous day's YYYY-MM-DD key.
 */
export function getPreviousDateKey(dateKey: string): string {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  date.setDate(date.getDate() - 1);
  return formatDateKey(date);
}

/**
 * Determines whether a streak is still active on a given date key (completed today or yesterday).
 *
 * @param streak - Current streak metadata.
 * @param todayKey - Today's YYYY-MM-DD key.
 * @returns True if streak is active today or yesterday.
 */
export function isStreakActive(streak: StreakState, todayKey: string = formatDateKey()): boolean {
  if (streak.currentStreak <= 0 || !streak.lastCompletedDate) {
    return false;
  }
  const yesterdayKey = getPreviousDateKey(todayKey);
  return streak.lastCompletedDate === todayKey || streak.lastCompletedDate === yesterdayKey;
}

/**
 * Updates the student's streak when a daily learning activity is completed on todayKey.
 *
 * @param streak - Existing streak metadata.
 * @param todayKey - Calendar date key for the completion event.
 * @returns Updated streak state.
 */
export function incrementStreakForDate(
  streak: StreakState,
  todayKey: string = formatDateKey(),
): StreakState {
  if (streak.lastCompletedDate === todayKey) {
    return streak;
  }

  const yesterdayKey = getPreviousDateKey(todayKey);
  const nextCurrent = streak.lastCompletedDate === yesterdayKey ? streak.currentStreak + 1 : 1;

  return {
    currentStreak: nextCurrent,
    longestStreak: Math.max(streak.longestStreak, nextCurrent),
    lastCompletedDate: todayKey,
  };
}

/**
 * Toggles a daily task's completion status and updates the streak when a task is marked done.
 *
 * @param tasks - Current daily tasks list.
 * @param taskId - ID of the task being toggled.
 * @param streak - Current streak state.
 * @param todayKey - Today's calendar key (defaults to current date).
 * @returns Updated tasks array and updated streak state.
 */
export function toggleDailyTaskAndUpdateStreak(
  tasks: DailyTask[],
  taskId: string,
  streak: StreakState,
  todayKey: string = formatDateKey(),
): {tasks: DailyTask[]; streak: StreakState} {
  let markedCompleted = false;

  const updatedTasks = tasks.map((task) => {
    if (task.id !== taskId) {
      return task;
    }
    const nextCompleted = !task.completed;
    if (nextCompleted) {
      markedCompleted = true;
    }
    return {
      ...task,
      completed: nextCompleted,
    };
  });

  const nextStreak = markedCompleted ? incrementStreakForDate(streak, todayKey) : streak;

  return {
    tasks: updatedTasks,
    streak: nextStreak,
  };
}
