import {Flame} from 'lucide-react';
import {memo, useMemo} from 'react';
import type {DailyTask, StreakState} from '../types';
import {calculateDailyTasksProgress} from '../utils/progress';

interface DailyTasksCardProps {
  tasks: DailyTask[];
  streak: StreakState;
  onToggleTask: (taskId: string) => void;
}

/**
 * Daily habit checklist sidebar card that updates the student's consistency streak.
 */
export const DailyTasksCard = memo(function DailyTasksCard({
  tasks,
  streak,
  onToggleTask,
}: DailyTasksCardProps) {
  const progress = useMemo(() => calculateDailyTasksProgress(tasks), [tasks]);

  return (
    <aside
      aria-label="Daily learning tasks and streak"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Daily Habits</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Complete a task today to extend your study streak.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-amber-700">
          <Flame className="h-4 w-4" aria-hidden="true" />
          <span
            data-testid="daily-streak-value"
            className="font-mono text-sm font-semibold tabular-nums"
          >
            {streak.currentStreak}d
          </span>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            {progress.completedCount} of {progress.totalCount} completed
          </span>
          <span className="font-mono tabular-nums">{progress.percentage}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Daily tasks completion"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-transform duration-200"
            style={{width: `${progress.percentage}%`}}
          />
        </div>
      </div>

      <ul className="mt-4 divide-y divide-slate-100">
        {tasks.map((task) => {
          const inputId = `daily-task-${task.id}`;
          return (
            <li key={task.id} className="py-3 first:pt-1 last:pb-0">
              <div className="flex items-start gap-3">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleTask(task.id)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                />
                <label
                  htmlFor={inputId}
                  className={`flex-1 cursor-pointer text-sm leading-snug ${
                    task.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                  }`}
                >
                  <span>{task.title}</span>
                  <span className="ml-2 font-mono text-xs text-slate-400 tabular-nums">
                    {task.minutes}m
                  </span>
                </label>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
        Best streak:{' '}
        <span className="font-mono font-medium text-slate-700 tabular-nums">
          {streak.longestStreak} {streak.longestStreak === 1 ? 'day' : 'days'}
        </span>
      </div>
    </aside>
  );
});
