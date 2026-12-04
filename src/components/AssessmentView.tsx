import {ArrowRight, Plus, X} from 'lucide-react';
import {memo, useState, type FormEvent} from 'react';
import {ASSESSMENT_QUESTIONS} from '../constants/assessment';
import type {CareerTrack, StudentProfile} from '../types';
import type {ProgressSummary} from '../utils/progress';

interface AssessmentViewProps {
  profile: StudentProfile;
  answers: Record<string, string>;
  progress: ProgressSummary;
  recommendedCareer: CareerTrack | null;
  onUpdateProfile: (field: 'name' | 'major' | 'year', value: string) => string | null;
  onAddSkill: (rawSkill: string) => string | null;
  onRemoveSkill: (skill: string) => void;
  onAnswerQuestion: (questionId: string, optionId: string) => void;
  onContinueToCareers: () => void;
}

/**
 * Interactive student profile & career assessment view with live progress tracking.
 */
export const AssessmentView = memo(function AssessmentView({
  profile,
  answers,
  progress,
  recommendedCareer,
  onUpdateProfile,
  onAddSkill,
  onRemoveSkill,
  onAnswerQuestion,
  onContinueToCareers,
}: AssessmentViewProps) {
  const [skillInput, setSkillInput] = useState('');
  const [skillError, setSkillError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const handleSkillSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = onAddSkill(skillInput);
    if (error) {
      setSkillError(error);
      return;
    }
    setSkillError(null);
    setSkillInput('');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Career Discovery Assessment
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Share your current skills and answer four short questions to calibrate your roadmap.
            </p>
          </div>
          <div className="text-right">
            <span
              data-testid="assessment-progress-text"
              className="font-mono text-sm font-semibold text-blue-700 tabular-nums"
            >
              {progress.percentage}% complete
            </span>
            <p className="text-xs text-slate-500">
              {progress.completedCount} of {progress.totalCount} answered
            </p>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Assessment completion"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-blue-700 transition-transform duration-200"
            style={{width: `${progress.percentage}%`}}
          />
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="student-name-input"
              className="block text-xs font-medium text-slate-700"
            >
              Your Name
            </label>
            <input
              id="student-name-input"
              type="text"
              value={profile.name}
              onChange={(event) => {
                const error = onUpdateProfile('name', event.target.value);
                setProfileError(error);
              }}
              placeholder="e.g., Maya Chen"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="student-major-input"
              className="block text-xs font-medium text-slate-700"
            >
              Major or Focus
            </label>
            <input
              id="student-major-input"
              type="text"
              value={profile.major}
              onChange={(event) => {
                const error = onUpdateProfile('major', event.target.value);
                setProfileError(error);
              }}
              placeholder="e.g., Computer Science"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="student-year-select"
              className="block text-xs font-medium text-slate-700"
            >
              Academic Year
            </label>
            <select
              id="student-year-select"
              value={profile.year}
              onChange={(event) => onUpdateProfile('year', event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="Freshman">Freshman</option>
              <option value="Sophomore">Sophomore</option>
              <option value="Junior">Junior</option>
              <option value="Senior">Senior</option>
              <option value="Graduate">Graduate</option>
            </select>
          </div>
        </div>

        {profileError && (
          <p role="alert" className="mt-2 text-xs text-rose-700">
            {profileError}
          </p>
        )}

        <form onSubmit={handleSkillSubmit} className="mt-5 border-t border-slate-100 pt-5">
          <label htmlFor="add-skill-input" className="block text-xs font-medium text-slate-700">
            Current Skills
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="add-skill-input"
              type="text"
              value={skillInput}
              onChange={(event) => setSkillInput(event.target.value)}
              placeholder="Add a skill (e.g., TypeScript, Python, SQL)"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Skill</span>
            </button>
          </div>
          {skillError && (
            <p role="alert" className="mt-1.5 text-xs text-rose-700">
              {skillError}
            </p>
          )}

          {profile.skills.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Added skills">
              {profile.skills.map((skill) => (
                <li
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    aria-label={`Remove skill ${skill}`}
                    onClick={() => onRemoveSkill(skill)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No skills added yet. Add skills to calculate accurate career skill-gap matches.
            </p>
          )}
        </form>
      </section>

      <section aria-label="Assessment questions" className="space-y-4">
        {ASSESSMENT_QUESTIONS.map((question, index) => {
          const selectedOptionId = answers[question.id];
          return (
            <fieldset key={question.id} className="rounded-xl border border-slate-200 bg-white p-6">
              <legend className="text-xs font-medium text-slate-500">
                0{index + 1}. {question.category}
              </legend>
              <p className="mt-1 text-base font-semibold text-slate-900">{question.prompt}</p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {question.options.map((option) => {
                  const isSelected = selectedOptionId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onAnswerQuestion(question.id, option.id)}
                      className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50/70 font-medium text-blue-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {recommendedCareer
              ? `Top Match: ${recommendedCareer.title}`
              : 'Answer at least one question to preview your top career match'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Explore career tracks, skill gaps, and AI-tailored roadmaps next.
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueToCareers}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-slate-800"
        >
          <span>Explore Careers</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
});
