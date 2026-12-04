import {describe, expect, it, vi} from 'vitest';
import {
  createGeminiClient,
  handleMentorRequest,
  handleRecommendRequest,
  type GeminiClientLike,
} from '../server/geminiHandler';

describe('Server Gemini handler (mocked SDK)', () => {
  it('throws a clear error when GEMINI_API_KEY is missing', () => {
    expect(() => createGeminiClient('')).toThrow('GEMINI_API_KEY is not configured');
  });

  it('calls injected Gemini client for career recommendations', async () => {
    const generateContent = vi.fn().mockResolvedValue({
      text: JSON.stringify({
        careerTitle: 'Frontend Product Engineer',
        rationale: 'Strong UI affinity',
        prioritySkills: ['Testing'],
        roadmapMilestones: [],
      }),
    });
    const mockClient: GeminiClientLike = {models: {generateContent}};

    const raw = await handleRecommendRequest(
      {
        studentName: 'Maya',
        major: 'CS',
        skills: ['TypeScript'],
        assessmentSummary: 'Frontend interest',
      },
      mockClient,
    );

    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(raw).toContain('Frontend Product Engineer');
  });

  it('throws on empty response from Gemini mentor model', async () => {
    const mockClient: GeminiClientLike = {
      models: {
        generateContent: vi.fn().mockResolvedValue({text: ''}),
      },
    };

    await expect(
      handleMentorRequest(
        {
          message: 'How do I start?',
          skills: [],
          completedMilestones: 0,
          totalMilestones: 4,
        },
        mockClient,
      ),
    ).rejects.toThrow('empty mentor response');
  });
});
