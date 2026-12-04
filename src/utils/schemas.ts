import {z} from 'zod';

/**
 * Zod schema validating a single AI-generated roadmap milestone.
 */
export const aiMilestoneSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().min(4).max(400),
  estimatedHours: z.number().int().min(1).max(200),
  phase: z.enum(['Foundation', 'Build', 'Launch']),
});

/**
 * Zod schema validating structured AI career recommendation responses.
 */
export const aiCareerRecommendationSchema = z.object({
  careerTitle: z.string().min(2).max(100),
  rationale: z.string().min(10).max(600),
  prioritySkills: z.array(z.string().min(1).max(60)).min(1).max(8),
  roadmapMilestones: z.array(aiMilestoneSchema).min(1).max(10),
});

/**
 * Zod schema validating structured AI mentor chat replies.
 */
export const aiMentorReplySchema = z.object({
  reply: z.string().min(1).max(2000),
  suggestedActions: z.array(z.string().min(1).max(160)).max(5),
});

/**
 * Zod schema validating persisted localStorage state for safe hydration.
 */
export const persistedStateSchema = z.object({
  version: z.number().int().min(1),
  isDemoMode: z.boolean(),
  profile: z.object({
    name: z.string().max(80),
    major: z.string().max(80),
    year: z.string().max(40),
    skills: z.array(z.string().max(60)).max(50),
    interests: z.array(z.string().max(60)).max(30),
  }),
  assessmentAnswers: z.record(z.string(), z.string()),
  selectedCareerId: z.string().nullable(),
  roadmap: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      description: z.string(),
      estimatedHours: z.number().nonnegative(),
      phase: z.enum(['Foundation', 'Build', 'Launch']),
      completed: z.boolean(),
    }),
  ),
  dailyTasks: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      minutes: z.number().positive(),
      completed: z.boolean(),
    }),
  ),
  streak: z.object({
    currentStreak: z.number().int().nonnegative(),
    longestStreak: z.number().int().nonnegative(),
    lastCompletedDate: z.string().nullable(),
  }),
  chatMessages: z.array(
    z.object({
      id: z.string().min(1),
      role: z.enum(['user', 'assistant']),
      content: z.string(),
      timestamp: z.string(),
      isError: z.boolean().optional(),
    }),
  ),
});
