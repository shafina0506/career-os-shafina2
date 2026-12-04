import {ExternalLink, Search} from 'lucide-react';
import {memo, useMemo, useState} from 'react';
import {CURATED_OPPORTUNITIES} from '../constants/opportunities';
import type {OpportunityFilterCategory, WorkMode} from '../types';
import {filterOpportunities} from '../utils/opportunities';
import {sanitizeTextInput} from '../utils/validation';

const CATEGORY_OPTIONS: Array<{value: OpportunityFilterCategory; label: string}> = [
  {value: 'all', label: 'All Types'},
  {value: 'internship', label: 'Internships'},
  {value: 'hackathon', label: 'Hackathons'},
  {value: 'fellowship', label: 'Fellowships'},
  {value: 'scholarship', label: 'Scholarships'},
];

/**
 * Filterable directory of student internships, hackathons, fellowships, and scholarships.
 */
export const OpportunitiesView = memo(function OpportunitiesView() {
  const [category, setCategory] = useState<OpportunityFilterCategory>('all');
  const [workMode, setWorkMode] = useState<'all' | WorkMode>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(
    () =>
      filterOpportunities(CURATED_OPPORTUNITIES, {
        category,
        workMode,
        searchQuery: sanitizeTextInput(searchQuery),
      }),
    [category, workMode, searchQuery],
  );

  const handleResetFilters = () => {
    setCategory('all');
    setWorkMode('all');
    setSearchQuery('');
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Curated Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Filter internships, hackathons, scholarships, and fellowships matched to student
            builders.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {filtered.length} matching
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-3 border-b border-slate-100 pb-5">
        <div className="min-w-56 flex-1">
          <label htmlFor="opportunity-search" className="block text-xs font-medium text-slate-700">
            Search opportunities
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="opportunity-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by title, organization, or skill..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="opportunity-category-select"
            className="block text-xs font-medium text-slate-700"
          >
            Category
          </label>
          <select
            id="opportunity-category-select"
            value={category}
            onChange={(event) => setCategory(event.target.value as OpportunityFilterCategory)}
            className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="opportunity-mode-select"
            className="block text-xs font-medium text-slate-700"
          >
            Work Mode
          </label>
          <select
            id="opportunity-mode-select"
            value={workMode}
            onChange={(event) => setWorkMode(event.target.value as 'all' | WorkMode)}
            className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Modes</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">Onsite</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-800">
            No opportunities match your current filters.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search query or switching to All Types.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {filtered.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="capitalize">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{item.workMode}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">Due {item.deadline}</span>
                </div>
                <h2 className="mt-1 text-base font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {item.organization} — {item.stipendOrAward}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Skills: {item.requiredSkills.join(' · ')}
                </p>
              </div>

              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50"
              >
                <span>View Details</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
});

export default OpportunitiesView;
