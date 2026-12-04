import {memo} from 'react';
import type {CareerTrack, RoadmapMilestone} from '../types';
import type {RoadmapProgressSummary} from '../utils/progress';

interface RoadmapViewProps {
  selectedCareer: CareerTrack | null;
  milestones: RoadmapMilestone[];
  progress: RoadmapProgressSummary;
  onToggleMilestone: (milestoneId: string) => void;
  onGoToCareers: () => void;
}

/**
 * Displays the student's milestone learning roadmap with live completion percentage.
 */
export const RoadmapView = memo(function RoadmapView({
  selectedCareer,
  milestones,
  progress,
  onToggleMilestone,
  onGoToCareers,
}: RoadmapViewProps) {
  if (milestones.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-900">No roadmap active yet</h1>
        <p className="mt-2 text-sm text-slate-600">
          Select a career track or generate an AI roadmap to start tracking your learning
          milestones.
        </p>
        <button
          type="button"
          onClick={onGoToCareers}
          className="mt-5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Choose a Career Track
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {selectedCareer ? `${selectedCareer.title} Roadmap` : 'Learning Roadmap'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Check off milestones as you complete projects and build verifiable skills.
            </p>
          </div>
          <div className="text-right">
            <span
              data-testid="roadmap-progress-text"
              className="font-mono text-sm font-semibold text-emerald-700 tabular-nums"
            >
              {progress.percentage}% complete
            </span>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              {progress.completedCount}/{progress.totalCount} milestones · {progress.completedHours}
              /{progress.totalHours}h
            </p>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Roadmap milestone completion"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-transform duration-200"
            style={{width: `${progress.percentage}%`}}
          />
        </div>

        <ul className="mt-6 divide-y divide-slate-100">
          {milestones.map((milestone) => {
            const checkboxId = `milestone-${milestone.id}`;
            return (
              <li key={milestone.id} className="py-4 first:pt-2 last:pb-0">
                <div className="flex items-start gap-3.5">
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={milestone.completed}
                    onChange={() => onToggleMilestone(milestone.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor={checkboxId}
                        className={`cursor-pointer text-base font-semibold ${
                          milestone.completed ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {milestone.title}
                      </label>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {milestone.phase} · {milestone.estimatedHours}h
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{milestone.description}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
});

export default RoadmapView;
