import {RotateCcw} from 'lucide-react';
import {memo} from 'react';

interface StudentStatusBarProps {
  studentName: string;
  major: string;
  careerTitle: string | null;
  roadmapPercentage: number;
  currentStreak: number;
  isDemoMode: boolean;
  onReset: () => void;
}

/**
 * Compact workspace summary bar displaying active student context, progress metrics,
 * study streak, and a reset action.
 */
export const StudentStatusBar = memo(function StudentStatusBar({
  studentName,
  major,
  careerTitle,
  roadmapPercentage,
  currentStreak,
  isDemoMode,
  onReset,
}: StudentStatusBarProps) {
  const displayName = studentName.trim().length > 0 ? studentName : 'Student Profile';
  const displayMajor = major.trim().length > 0 ? major : 'Exploring Majors';

  return (
    <section
      aria-label="Student progress overview"
      className="border-b border-slate-200 bg-slate-50/80"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{displayName}</span>
          <span aria-hidden="true">·</span>
          <span>{displayMajor}</span>
          {isDemoMode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-blue-700">Demo Mode</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{careerTitle ? `Target: ${careerTitle}` : 'No career selected'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Roadmap</span>
            <span
              data-testid="status-roadmap-progress"
              className="font-mono font-semibold text-slate-900 tabular-nums"
            >
              {roadmapPercentage}%
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Streak</span>
            <span
              data-testid="status-streak-count"
              className="font-mono font-semibold text-amber-700 tabular-nums"
            >
              {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
            </span>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </section>
  );
});
