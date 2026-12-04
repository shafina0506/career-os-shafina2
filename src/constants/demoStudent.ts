import type {DailyTask, PathPilotState} from '../types';
import {CAREER_TRACKS} from './careers';

/**
 * Storage key for persisted PathPilot state in localStorage.
 */
export const STORAGE_KEY = 'pathpilot_app_state_v1';

/**
 * Current schema version for persisted application state.
 */
export const STATE_VERSION = 1;

/**
 * Default daily habit tasks for every student session.
 */
export const DEFAULT_DAILY_TASKS: DailyTask[] = [
  {
    id: 'task-practice',
    title: 'Complete 25 minutes of focused skill practice',
    minutes: 25,
    completed: false,
  },
  {
    id: 'task-project',
    title: 'Push one small improvement to a portfolio project',
    minutes: 30,
    completed: false,
  },
  {
    id: 'task-outreach',
    title: 'Review one open internship or fellowship requirement',
    minutes: 15,
    completed: false,
  },
];

/**
 * Creates a clean initial PathPilot state for a new or reset student session.
 *
 * @returns Fresh initial PathPilotState.
 */
export function createInitialState(): PathPilotState {
  return {
    version: STATE_VERSION,
    isDemoMode: false,
    profile: {
      name: '',
      major: '',
      year: 'Sophomore',
      skills: [],
      interests: [],
    },
    assessmentAnswers: {},
    selectedCareerId: null,
    roadmap: [],
    dailyTasks: DEFAULT_DAILY_TASKS.map((task) => ({...task})),
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastCompletedDate: null,
    },
    chatMessages: [
      {
        id: 'welcome-msg',
        role: 'assistant',
        content:
          'Welcome to PathPilot. Complete your career assessment or load the demo student profile, and ask me anything about closing skill gaps or preparing for internships.',
        timestamp: '2026-12-03T10:00:00.000Z',
      },
    ],
  };
}

/**
 * Creates a populated demo student state for one-click exploration.
 *
 * @param referenceDate - Optional ISO date key (YYYY-MM-DD) for yesterday's streak baseline.
 * @returns Populated demo student PathPilotState.
 */
export function createDemoStudentState(referenceDate = '2026-12-02'): PathPilotState {
  const demoCareer = CAREER_TRACKS[0];

  return {
    version: STATE_VERSION,
    isDemoMode: true,
    profile: {
      name: 'Maya Chen',
      major: 'Computer Science',
      year: 'Junior',
      skills: ['TypeScript', 'React', 'REST APIs'],
      interests: ['Frontend Engineering', 'Developer Tools', 'Accessibility'],
    },
    assessmentAnswers: {
      'q1-work-style': 'q1-frontend',
      'q2-tools': 'q2-react',
      'q3-impact': 'q3-polish',
      'q4-environment': 'q4-startup',
    },
    selectedCareerId: demoCareer.id,
    roadmap: demoCareer.defaultMilestones.map((milestone, index) => ({
      ...milestone,
      completed: index === 0,
    })),
    dailyTasks: DEFAULT_DAILY_TASKS.map((task, index) => ({
      ...task,
      completed: index === 0,
    })),
    streak: {
      currentStreak: 4,
      longestStreak: 6,
      lastCompletedDate: referenceDate,
    },
    chatMessages: [
      {
        id: 'demo-msg-1',
        role: 'assistant',
        content:
          'Hi Maya! Based on your Frontend Product Engineer goal, your top skill gaps right now are Tailwind CSS, Testing, and Accessibility. Want a 1-week study plan?',
        timestamp: '2026-12-03T09:30:00.000Z',
      },
    ],
  };
}
