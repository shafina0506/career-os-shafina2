import {describe, expect, it} from 'vitest';
import {ASSESSMENT_QUESTIONS} from '../src/constants/assessment';
import {CAREER_TRACKS} from '../src/constants/careers';
import {
  createDemoStudentState,
  createInitialState,
  STORAGE_KEY,
} from '../src/constants/demoStudent';
import {CURATED_OPPORTUNITIES} from '../src/constants/opportunities';
import {parseAiJsonWithFallback, stripMarkdownCodeFences} from '../src/utils/jsonParser';
import {filterOpportunities} from '../src/utils/opportunities';
import {
  calculateAssessmentProgress,
  calculateDailyTasksProgress,
  calculatePercentage,
  calculateRoadmapProgress,
} from '../src/utils/progress';
import {aiMentorReplySchema} from '../src/utils/schemas';
import {calculateSkillGap, recommendCareerFromAssessment} from '../src/utils/skillGap';
import {loadAppState, resetAppState, saveAppState} from '../src/utils/storage';
import {
  formatDateKey,
  getPreviousDateKey,
  incrementStreakForDate,
  isStreakActive,
  toggleDailyTaskAndUpdateStreak,
} from '../src/utils/streak';
import {
  sanitizeTextInput,
  validateChatMessage,
  validateSkillInput,
  validateStudentName,
} from '../src/utils/validation';

describe('Progress utilities', () => {
  it('calculates bounded percentages safely including zero total', () => {
    expect(calculatePercentage(0, 0)).toBe(0);
    expect(calculatePercentage(2, 4)).toBe(50);
    expect(calculatePercentage(7, 4)).toBe(100);
    expect(calculatePercentage(-1, 4)).toBe(0);
  });

  it('computes assessment progress from answered questions', () => {
    const progress = calculateAssessmentProgress(
      {'q1-work-style': 'q1-frontend', 'q2-tools': 'q2-react'},
      4,
    );
    expect(progress).toEqual({
      completedCount: 2,
      totalCount: 4,
      percentage: 50,
    });
  });

  it('computes roadmap milestone counts, hours, and percentage', () => {
    const progress = calculateRoadmapProgress([
      {
        id: 'm1',
        title: 'A',
        description: 'D1',
        estimatedHours: 6,
        phase: 'Foundation',
        completed: true,
      },
      {
        id: 'm2',
        title: 'B',
        description: 'D2',
        estimatedHours: 14,
        phase: 'Build',
        completed: false,
      },
    ]);
    expect(progress).toEqual({
      completedCount: 1,
      totalCount: 2,
      completedHours: 6,
      totalHours: 20,
      percentage: 50,
    });
  });

  it('computes daily tasks completion progress', () => {
    const progress = calculateDailyTasksProgress([
      {id: 't1', title: 'Task 1', minutes: 15, completed: true},
      {id: 't2', title: 'Task 2', minutes: 20, completed: true},
      {id: 't3', title: 'Task 3', minutes: 25, completed: false},
    ]);
    expect(progress).toEqual({completedCount: 2, totalCount: 3, percentage: 67});
  });
});

describe('Streak logic utilities', () => {
  it('formats calendar date keys and derives previous day key', () => {
    expect(formatDateKey(new Date(2026, 11, 3))).toBe('2026-12-03');
    expect(getPreviousDateKey('2026-12-01')).toBe('2026-11-30');
  });

  it('increments streak on consecutive day, preserves on same day, and resets after gap', () => {
    const start = incrementStreakForDate(
      {currentStreak: 0, longestStreak: 0, lastCompletedDate: null},
      '2026-12-01',
    );
    expect(start).toEqual({currentStreak: 1, longestStreak: 1, lastCompletedDate: '2026-12-01'});

    const consecutive = incrementStreakForDate(start, '2026-12-02');
    expect(consecutive).toEqual({
      currentStreak: 2,
      longestStreak: 2,
      lastCompletedDate: '2026-12-02',
    });

    const sameDay = incrementStreakForDate(consecutive, '2026-12-02');
    expect(sameDay).toEqual(consecutive);

    const afterGap = incrementStreakForDate(consecutive, '2026-12-05');
    expect(afterGap).toEqual({currentStreak: 1, longestStreak: 2, lastCompletedDate: '2026-12-05'});
  });

  it('evaluates whether streak is active today or yesterday', () => {
    expect(
      isStreakActive(
        {currentStreak: 3, longestStreak: 3, lastCompletedDate: '2026-12-02'},
        '2026-12-03',
      ),
    ).toBe(true);
    expect(
      isStreakActive(
        {currentStreak: 3, longestStreak: 3, lastCompletedDate: '2026-11-30'},
        '2026-12-03',
      ),
    ).toBe(false);
  });

  it('toggles daily task completion and increments streak once per day', () => {
    const tasks = [
      {id: 't1', title: 'Practice', minutes: 20, completed: false},
      {id: 't2', title: 'Build', minutes: 30, completed: false},
    ];
    const firstToggle = toggleDailyTaskAndUpdateStreak(
      tasks,
      't1',
      {currentStreak: 2, longestStreak: 2, lastCompletedDate: '2026-12-02'},
      '2026-12-03',
    );
    expect(firstToggle.tasks[0].completed).toBe(true);
    expect(firstToggle.streak.currentStreak).toBe(3);

    const secondToggleSameDay = toggleDailyTaskAndUpdateStreak(
      firstToggle.tasks,
      't2',
      firstToggle.streak,
      '2026-12-03',
    );
    expect(secondToggleSameDay.tasks[1].completed).toBe(true);
    expect(secondToggleSameDay.streak.currentStreak).toBe(3);
  });
});

describe('JSON parsing and fallback', () => {
  const fallback = {reply: 'Fallback guidance', suggestedActions: ['Review roadmap']};

  it('strips markdown code fences cleanly', () => {
    expect(stripMarkdownCodeFences('```json\n{"a": 1}\n```')).toBe('{"a": 1}');
  });

  it('parses valid fenced JSON matching Zod schema', () => {
    const raw = '```json\n{"reply":"Keep building","suggestedActions":["Write tests"]}\n```';
    const result = parseAiJsonWithFallback(raw, aiMentorReplySchema, fallback);
    expect(result.usedFallback).toBe(false);
    expect(result.data).toEqual({reply: 'Keep building', suggestedActions: ['Write tests']});
  });

  it('returns fallback on malformed JSON, empty text, or schema mismatch', () => {
    const malformed = parseAiJsonWithFallback('{bad json', aiMentorReplySchema, fallback);
    expect(malformed.usedFallback).toBe(true);
    expect(malformed.data).toEqual(fallback);

    const empty = parseAiJsonWithFallback('   ', aiMentorReplySchema, fallback);
    expect(empty.usedFallback).toBe(true);

    const wrongShape = parseAiJsonWithFallback('{"reply": 123}', aiMentorReplySchema, fallback);
    expect(wrongShape.usedFallback).toBe(true);
    expect(wrongShape.error).toContain('schema validation failed');
  });
});

describe('localStorage persistence utilities', () => {
  it('saves, loads, and resets validated PathPilot state', () => {
    const demo = createDemoStudentState('2026-12-02');
    expect(saveAppState(demo, STORAGE_KEY)).toBe(true);

    const loaded = loadAppState(createInitialState(), STORAGE_KEY);
    expect(loaded.profile.name).toBe('Maya Chen');
    expect(loaded.streak.currentStreak).toBe(4);

    const reset = resetAppState(createInitialState(), STORAGE_KEY);
    expect(reset.profile.name).toBe('');
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('recovers cleanly with fallback when localStorage contains corrupted JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    const fallback = createInitialState();
    const loaded = loadAppState(fallback, STORAGE_KEY);
    expect(loaded).toEqual(fallback);
  });
});

describe('Opportunities filtering and skill-gap analysis', () => {
  it('filters opportunities by category, work mode, and search query', () => {
    const internships = filterOpportunities(CURATED_OPPORTUNITIES, {
      category: 'internship',
      workMode: 'remote',
      searchQuery: 'react',
    });
    expect(internships).toHaveLength(1);
    expect(internships[0].organization).toBe('LinearCraft Labs');

    const empty = filterOpportunities(CURATED_OPPORTUNITIES, {
      category: 'scholarship',
      workMode: 'onsite',
      searchQuery: 'nonexistent',
    });
    expect(empty).toHaveLength(0);
  });

  it('calculates case-insensitive skill gaps and recommends best career match', () => {
    const gap = calculateSkillGap(
      ['typescript', 'react'],
      ['TypeScript', 'React', 'Testing', 'SQL'],
    );
    expect(gap.matchedSkills).toEqual(['TypeScript', 'React']);
    expect(gap.missingSkills).toEqual(['Testing', 'SQL']);
    expect(gap.matchPercentage).toBe(50);
    expect(gap.prioritySkill).toBe('Testing');

    const recommended = recommendCareerFromAssessment(
      {'q1-work-style': 'q1-data', 'q2-tools': 'q2-python'},
      ASSESSMENT_QUESTIONS,
      CAREER_TRACKS,
      ['Python', 'SQL'],
    );
    expect(recommended?.id).toBe('ml-data-engineer');
  });
});

describe('Input validation and sanitization', () => {
  it('strips HTML tags and validates chat, skill, and name inputs', () => {
    expect(sanitizeTextInput('  <b>Hello</b>   world \u0000 ')).toBe('Hello world');
    expect(validateChatMessage('   ').valid).toBe(false);
    expect(validateChatMessage('How do I prepare?').valid).toBe(true);
    expect(validateSkillInput('A').valid).toBe(false);
    expect(validateSkillInput('TypeScript').valid).toBe(true);
    expect(validateStudentName('').valid).toBe(false);
    expect(validateStudentName('Maya Chen').valid).toBe(true);
  });
});
