import {memo} from 'react';
import type {ActiveTab} from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  isDemoMode: boolean;
  onSelectTab: (tab: ActiveTab) => void;
  onLoadDemo: () => void;
}

const NAV_ITEMS: Array<{id: ActiveTab; label: string}> = [
  {id: 'assessment', label: 'Assessment'},
  {id: 'careers', label: 'Careers'},
  {id: 'roadmap', label: 'Roadmap'},
  {id: 'opportunities', label: 'Opportunities'},
  {id: 'mentor', label: 'Mentor'},
];

/**
 * Single-row three-zone top navigation bar for PathPilot.
 */
export const Header = memo(function Header({
  activeTab,
  isDemoMode,
  onSelectTab,
  onLoadDemo,
}: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            onSelectTab('assessment');
          }}
          className="font-display shrink-0 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap"
        >
          PathPilot
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`shrink-0 border-b-2 py-1 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'border-blue-700 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onLoadDemo}
            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {isDemoMode ? 'Reload Demo' : 'Load Demo Student'}
          </button>
        </div>
      </div>
    </header>
  );
});
