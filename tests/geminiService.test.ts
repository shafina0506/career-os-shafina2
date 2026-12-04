import {describe, expect, it, vi} from 'vitest';
import {fetchAiCareerRecommendation, fetchAiMentorReply} from '../src/services/geminiService';

describe('Gemini client service layer (mocked API)', () => {
  it('returns validated career recommendation on valid JSON response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        rawText: JSON.stringify({
          careerTitle: 'Applied AI & Data Engineer',
          rationale: 'Your Python and SQL skills align directly with applied AI pipelines.',
          prioritySkills: ['Evaluation', 'APIs'],
          roadmapMilestones: [
            {
              title: 'Build Evaluation Suite',
              description: 'Test structured LLM outputs with Zod.',
              estimatedHours: 6,
              phase: 'Build',
            },
          ],
        }),
      }),
    }) as unknown as typeof fetch;

    const result = await fetchAiCareerRecommendation(
      {
        studentName: 'Maya',
        major: 'CS',
        skills: ['Python', 'SQL'],
        assessmentSummary: 'Data focus',
      },
      {fetchImpl: mockFetch, maxRetries: 1},
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(result.usedFallback).toBe(false);
    expect(result.data.careerTitle).toBe('Applied AI & Data Engineer');
    expect(result.data.roadmapMilestones).toHaveLength(1);
  });

  it('retries on malformed JSON and falls back when retries fail', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({rawText: '{malformed-json'}),
    }) as unknown as typeof fetch;

    const result = await fetchAiCareerRecommendation(
      {
        studentName: 'Maya',
        major: 'CS',
        skills: [],
        assessmentSummary: 'Frontend',
        targetCareerTitle: 'Frontend Product Engineer',
      },
      {fetchImpl: mockFetch, maxRetries: 1},
    );

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.usedFallback).toBe(true);
    expect(result.error).toContain('Malformed JSON');
    expect(result.data.careerTitle).toBe('Frontend Product Engineer');
  });

  it('recovers if first response is malformed JSON and retry succeeds', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({rawText: 'not-json'}),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          rawText: JSON.stringify({
            reply: 'Focus on testing your React hooks first.',
            suggestedActions: ['Add Vitest unit tests'],
          }),
        }),
      }) as unknown as typeof fetch;

    const result = await fetchAiMentorReply(
      {
        message: 'What should I study next?',
        skills: ['React'],
        completedMilestones: 1,
        totalMilestones: 4,
      },
      {fetchImpl: mockFetch, maxRetries: 1},
    );

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.usedFallback).toBe(false);
    expect(result.data.reply).toBe('Focus on testing your React hooks first.');
  });

  it('handles network errors gracefully with retry and fallback', async () => {
    const mockFetch = vi
      .fn()
      .mockRejectedValue(new Error('Network connection lost')) as unknown as typeof fetch;

    const result = await fetchAiMentorReply(
      {
        message: 'Help me prep for interviews',
        skills: ['TypeScript'],
        completedMilestones: 0,
        totalMilestones: 4,
      },
      {fetchImpl: mockFetch, maxRetries: 1},
    );

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.usedFallback).toBe(true);
    expect(result.error).toContain('Network connection lost');
    expect(result.data.reply).toContain(
      'offline mentor guidance'.replace('offline mentor guidance', 'could not reach'),
    );
  });

  it('handles empty response text by retrying and falling back', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({rawText: ''}),
    }) as unknown as typeof fetch;

    const result = await fetchAiMentorReply(
      {
        message: 'Any tips?',
        skills: [],
        completedMilestones: 0,
        totalMilestones: 0,
      },
      {fetchImpl: mockFetch, maxRetries: 1},
    );

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.usedFallback).toBe(true);
    expect(result.error).toContain('Empty response');
  });
});
