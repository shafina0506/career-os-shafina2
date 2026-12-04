import type {AiCareerRecommendation, AiMentorReply} from '../types';
import {parseAiJsonWithFallback} from '../utils/jsonParser';
import {aiCareerRecommendationSchema, aiMentorReplySchema} from '../utils/schemas';

/**
 * Request payload for AI career recommendation generation.
 */
export interface CareerRecommendationRequest {
  studentName: string;
  major: string;
  skills: string[];
  assessmentSummary: string;
  targetCareerTitle?: string;
}

/**
 * Request payload for AI mentor chat messages.
 */
export interface MentorChatRequest {
  message: string;
  careerTitle?: string;
  skills: string[];
  completedMilestones: number;
  totalMilestones: number;
}

/**
 * Standardized service response with fallback metadata and optional user-facing warning.
 */
export interface ServiceResult<T> {
  data: T;
  usedFallback: boolean;
  error?: string;
}

/**
 * Configuration options for Gemini API client calls.
 */
export interface GeminiServiceOptions {
  maxRetries?: number;
  fetchImpl?: typeof fetch;
}

const DEFAULT_FALLBACK_RECOMMENDATION: AiCareerRecommendation = {
  careerTitle: 'Frontend Product Engineer',
  rationale:
    'Based on your profile, building polished, well-tested user interfaces with TypeScript and React offers the fastest path to high-impact internships.',
  prioritySkills: ['TypeScript', 'Testing', 'Accessibility'],
  roadmapMilestones: [
    {
      title: 'TypeScript & Component Architecture',
      description: 'Build modular React components with strict TypeScript interfaces.',
      estimatedHours: 8,
      phase: 'Foundation',
    },
    {
      title: 'Automated Testing & Quality',
      description: 'Add unit and component tests using Vitest and React Testing Library.',
      estimatedHours: 8,
      phase: 'Build',
    },
    {
      title: 'Production Portfolio Launch',
      description: 'Deploy your verified project with CI checks and clear documentation.',
      estimatedHours: 10,
      phase: 'Launch',
    },
  ],
};

const DEFAULT_FALLBACK_MENTOR_REPLY: AiMentorReply = {
  reply:
    'I could not reach the live AI mentor right now, so here is a reliable next step: focus on completing one roadmap milestone and logging 25 minutes on your top missing skill today.',
  suggestedActions: [
    'Review your skill gaps in the Careers tab',
    'Complete one daily practice task to keep your streak alive',
  ],
};

async function postJsonWithRetry(
  url: string,
  body: unknown,
  fetchImpl: typeof fetch,
): Promise<string> {
  const response = await fetchImpl(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'rawText' in payload &&
    typeof (payload as {rawText: unknown}).rawText === 'string'
  ) {
    return (payload as {rawText: string}).rawText;
  }

  throw new Error('Server response missing rawText payload.');
}

/**
 * Requests an AI career recommendation and learning roadmap from the backend Gemini proxy.
 * Automatically retries malformed, empty, or transient failed responses before falling back.
 *
 * @param request - Student profile and assessment context.
 * @param options - Optional retry and fetch overrides for testing.
 * @returns Validated recommendation with fallback status.
 */
export async function fetchAiCareerRecommendation(
  request: CareerRecommendationRequest,
  options: GeminiServiceOptions = {},
): Promise<ServiceResult<AiCareerRecommendation>> {
  const maxRetries = options.maxRetries ?? 1;
  const fetchImpl = options.fetchImpl ?? fetch;

  const fallbackRecommendation: AiCareerRecommendation = request.targetCareerTitle
    ? {
        ...DEFAULT_FALLBACK_RECOMMENDATION,
        careerTitle: request.targetCareerTitle,
      }
    : DEFAULT_FALLBACK_RECOMMENDATION;

  let lastError = 'Unable to reach AI advisor right now.';

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const rawText = await postJsonWithRetry('/api/gemini/recommend', request, fetchImpl);
      const parsed = parseAiJsonWithFallback(
        rawText,
        aiCareerRecommendationSchema,
        fallbackRecommendation,
      );

      if (!parsed.usedFallback) {
        return {
          data: parsed.data,
          usedFallback: false,
        };
      }

      lastError = parsed.error ?? 'Invalid AI recommendation format.';
    } catch (error) {
      lastError =
        error instanceof Error ? error.message : 'Network error calling AI recommendation service.';
    }
  }

  return {
    data: fallbackRecommendation,
    usedFallback: true,
    error: `${lastError} Showing curated fallback recommendation instead.`,
  };
}

/**
 * Sends a student question to the backend Gemini mentor endpoint with retry, Zod validation, and fallback.
 *
 * @param request - Chat message and current student progress context.
 * @param options - Optional retry and fetch overrides for testing.
 * @returns Validated mentor reply with fallback status.
 */
export async function fetchAiMentorReply(
  request: MentorChatRequest,
  options: GeminiServiceOptions = {},
): Promise<ServiceResult<AiMentorReply>> {
  const maxRetries = options.maxRetries ?? 1;
  const fetchImpl = options.fetchImpl ?? fetch;
  let lastError = 'Unable to reach AI mentor right now.';

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const rawText = await postJsonWithRetry('/api/gemini/mentor', request, fetchImpl);
      const parsed = parseAiJsonWithFallback(
        rawText,
        aiMentorReplySchema,
        DEFAULT_FALLBACK_MENTOR_REPLY,
      );

      if (!parsed.usedFallback) {
        return {
          data: parsed.data,
          usedFallback: false,
        };
      }

      lastError = parsed.error ?? 'Invalid AI mentor response format.';
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'Network error calling AI mentor.';
    }
  }

  return {
    data: DEFAULT_FALLBACK_MENTOR_REPLY,
    usedFallback: true,
    error: `${lastError} Using offline mentor guidance.`,
  };
}
