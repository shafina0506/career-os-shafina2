import {GoogleGenAI, Type} from '@google/genai';
import {z} from 'zod';

const MODEL_NAME = 'gemini-4-hydrogen';

const recommendationRequestSchema = z.object({
  studentName: z.string().max(80).default('Student'),
  major: z.string().max(80).default('Undeclared'),
  skills: z.array(z.string().max(60)).max(30).default([]),
  assessmentSummary: z.string().min(1).max(1000),
  targetCareerTitle: z.string().max(100).optional(),
});

const mentorRequestSchema = z.object({
  message: z.string().min(1).max(500),
  careerTitle: z.string().max(100).optional(),
  skills: z.array(z.string().max(60)).max(30).default([]),
  completedMilestones: z.number().int().nonnegative().default(0),
  totalMilestones: z.number().int().nonnegative().default(0),
});

/**
 * Minimal interface describing the subset of GoogleGenAI used by the server handler.
 * Enables clean dependency injection and mocking in automated tests.
 */
export interface GeminiClientLike {
  models: {
    generateContent: (params: {
      model: string;
      contents: string;
      config?: Record<string, unknown>;
    }) => Promise<{text?: string}>;
  };
}

/**
 * Creates a configured GoogleGenAI client for server-side requests using GEMINI_API_KEY.
 *
 * @param apiKey - Optional API key override; defaults to process.env.GEMINI_API_KEY.
 * @returns Configured GoogleGenAI instance.
 */
export function createGeminiClient(apiKey = process.env.GEMINI_API_KEY): GeminiClientLike {
  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Generates a structured career recommendation and roadmap via Gemini on the server.
 *
 * @param payload - Unvalidated request body from POST /api/gemini/recommend.
 * @param client - Optional injected Gemini client for testing.
 * @returns Raw JSON text response from the model.
 */
export async function handleRecommendRequest(
  payload: unknown,
  client?: GeminiClientLike,
): Promise<string> {
  const parsed = recommendationRequestSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(
      `Invalid recommendation request: ${parsed.error.issues[0]?.message ?? 'Bad input'}`,
    );
  }

  const ai = client ?? createGeminiClient();
  const {studentName, major, skills, assessmentSummary, targetCareerTitle} = parsed.data;

  const prompt = [
    `Student Name: ${studentName}`,
    `Major: ${major}`,
    `Current Skills: ${skills.length > 0 ? skills.join(', ') : 'None listed yet'}`,
    `Assessment Summary: ${assessmentSummary}`,
    targetCareerTitle
      ? `Target Career Focus: ${targetCareerTitle}`
      : 'Suggest the best matching tech/product career.',
    'Return a concise, actionable career recommendation and a 4-milestone learning roadmap.',
  ].join('\n');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are PathPilot, an expert academic and career advisor for university students. Return valid JSON only matching the requested schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          careerTitle: {type: Type.STRING},
          rationale: {type: Type.STRING},
          prioritySkills: {
            type: Type.ARRAY,
            items: {type: Type.STRING},
          },
          roadmapMilestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: {type: Type.STRING},
                description: {type: Type.STRING},
                estimatedHours: {type: Type.INTEGER},
                phase: {type: Type.STRING},
              },
              required: ['title', 'description', 'estimatedHours', 'phase'],
            },
          },
        },
        required: ['careerTitle', 'rationale', 'prioritySkills', 'roadmapMilestones'],
      },
    },
  });

  if (!response.text || response.text.trim().length === 0) {
    throw new Error('Gemini returned an empty recommendation response.');
  }

  return response.text;
}

/**
 * Generates a structured AI mentor chat response via Gemini on the server.
 *
 * @param payload - Unvalidated request body from POST /api/gemini/mentor.
 * @param client - Optional injected Gemini client for testing.
 * @returns Raw JSON text response from the model.
 */
export async function handleMentorRequest(
  payload: unknown,
  client?: GeminiClientLike,
): Promise<string> {
  const parsed = mentorRequestSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(`Invalid mentor request: ${parsed.error.issues[0]?.message ?? 'Bad input'}`);
  }

  const ai = client ?? createGeminiClient();
  const {message, careerTitle, skills, completedMilestones, totalMilestones} = parsed.data;

  const prompt = [
    `Student Career Goal: ${careerTitle ?? 'Exploring options'}`,
    `Student Skills: ${skills.length > 0 ? skills.join(', ') : 'Early stage'}`,
    `Roadmap Progress: ${completedMilestones} of ${totalMilestones} milestones completed`,
    `Student Question: ${message}`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are the PathPilot Career Mentor. Give practical, encouraging, student-friendly advice with 2-3 concrete next steps. Return valid JSON only.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {type: Type.STRING},
          suggestedActions: {
            type: Type.ARRAY,
            items: {type: Type.STRING},
          },
        },
        required: ['reply', 'suggestedActions'],
      },
    },
  });

  if (!response.text || response.text.trim().length === 0) {
    throw new Error('Gemini returned an empty mentor response.');
  }

  return response.text;
}
