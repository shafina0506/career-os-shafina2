import {CheckCircle2, Sparkles} from 'lucide-react';
import {memo} from 'react';
import {CAREER_TRACKS} from '../constants/careers';
import type {CareerTrack, SkillGapReport} from '../types';
import {calculateSkillGap} from '../utils/skillGap';

interface CareerExplorerViewProps {
  studentSkills: string[];
  selectedCareerId: string | null;
  recommendedCareer: CareerTrack | null;
  skillGap: SkillGapReport | null;
  isGeneratingRoadmap: boolean;
  aiNotice: string | null;
  onSelectCareer: (careerId: string) => void;
  onGenerateAiRoadmap: () => void;
  onOpenRoadmap: () => void;
}

/**
 * Displays career tracks, skill-gap comparison, and AI roadmap generation.
 */
export const CareerExplorerView = memo(function CareerExplorerView({
  studentSkills,
  selectedCareerId,
  recommendedCareer,
  skillGap,
  isGeneratingRoadmap,
  aiNotice,
  onSelectCareer,
  onGenerateAiRoadmap,
  onOpenRoadmap,
}: CareerExplorerViewProps) {
  const selectedCareer = CAREER_TRACKS.find((career) => career.id === selectedCareerId) ?? null;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Career Tracks</h1>
            <p className="mt-1 text-sm text-slate-600">
              Select a target career to populate your roadmap and compute your skill-gap report.
            </p>
          </div>
          <button
            type="button"
            disabled={isGeneratingRoadmap}
            onClick={onGenerateAiRoadmap}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{isGeneratingRoadmap ? 'Generating Roadmap...' : 'Generate AI Roadmap'}</span>
          </button>
        </div>

        {aiNotice && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
          >
            {aiNotice}
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {CAREER_TRACKS.map((career) => {
            const isSelected = career.id === selectedCareerId;
            const isRecommended = recommendedCareer?.id === career.id;
            const gap = calculateSkillGap(studentSkills, career.requiredSkills);

            return (
              <article
                key={career.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  isSelected
                    ? 'border-blue-700 bg-blue-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{career.salaryRange}</span>
                    <span aria-hidden="true">·</span>
                    <span>{career.growthOutlook}</span>
                    {isRecommended && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">Assessment Match</span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-2 text-lg font-semibold text-slate-900">{career.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{career.summary}</p>

                  <div className="mt-4 text-xs text-slate-600">
                    <span className="font-medium text-slate-800">Required:</span>{' '}
                    {career.requiredSkills.join(' · ')}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="font-mono text-xs font-medium text-slate-700 tabular-nums">
                    {gap.matchPercentage}% skill match
                  </span>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectCareer(career.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {isSelected ? 'Selected' : `Select ${career.title}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selectedCareer && skillGap ? (
        <section
          aria-label="Skill gap analysis"
          className="rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Skill Gap Report — {selectedCareer.title}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {skillGap.prioritySkill
                  ? `Priority skill to focus on next: ${skillGap.prioritySkill}`
                  : 'You already cover every core skill listed for this role.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenRoadmap}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-slate-800"
            >
              Open Learning Roadmap
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-xs font-semibold text-emerald-800">
                Matched Skills ({skillGap.matchedSkills.length})
              </h3>
              {skillGap.matchedSkills.length > 0 ? (
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {skillGap.matchedSkills.map((skill) => (
                    <li key={skill} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  No matching skills logged yet. Add skills in the Assessment tab.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-xs font-semibold text-amber-800">
                Skills to Build ({skillGap.missingSkills.length})
              </h3>
              {skillGap.missingSkills.length > 0 ? (
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {skillGap.missingSkills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">No missing core skills.</p>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <p className="text-sm font-medium text-slate-800">No career track selected yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Choose any career card above to inspect your matched skills and missing gaps.
          </p>
        </section>
      )}
    </div>
  );
});

export default CareerExplorerView;
