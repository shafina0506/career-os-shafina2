import {useCallback, useState} from 'react';
import {fetchAiCareerRecommendation, fetchAiMentorReply} from '../services/geminiService';
import type {AiCareerRecommendation, ChatMessage, RoadmapMilestone} from '../types';
import {validateChatMessage} from '../utils/validation';

/**
 * Dependencies injected into useGeminiMentor for clean integration with state.
 */
export interface UseGeminiMentorParams {
  studentName: string;
  major: string;
  skills: string[];
  careerTitle?: string;
  completedMilestones: number;
  totalMilestones: number;
  onAppendMessage: (message: ChatMessage) => void;
  onApplyRoadmap: (careerTitle: string, milestones: RoadmapMilestone[]) => void;
}

/**
 * Return contract for the useGeminiMentor hook.
 */
export interface UseGeminiMentorReturn {
  isGeneratingRoadmap: boolean;
  isSendingChat: boolean;
  aiNotice: string | null;
  lastRecommendation: AiCareerRecommendation | null;
  clearNotice: () => void;
  generateAiRoadmap: (assessmentSummary: string) => Promise<void>;
  sendMentorMessage: (rawMessage: string) => Promise<boolean>;
}

/**
 * Hook managing AI career recommendation requests and mentor chat interactions with
 * input validation, loading states, and user-friendly fallback notices.
 *
 * @param params - Student context and state mutation callbacks.
 * @returns AI interaction handlers and status flags.
 */
export function useGeminiMentor(params: UseGeminiMentorParams): UseGeminiMentorReturn {
  const {
    studentName,
    major,
    skills,
    careerTitle,
    completedMilestones,
    totalMilestones,
    onAppendMessage,
    onApplyRoadmap,
  } = params;

  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [lastRecommendation, setLastRecommendation] = useState<AiCareerRecommendation | null>(null);

  const clearNotice = useCallback(() => {
    setAiNotice(null);
  }, []);

  const generateAiRoadmap = useCallback(
    async (assessmentSummary: string) => {
      setIsGeneratingRoadmap(true);
      setAiNotice(null);

      try {
        const result = await fetchAiCareerRecommendation({
          studentName: studentName || 'Student',
          major: major || 'Undeclared',
          skills,
          assessmentSummary,
          targetCareerTitle: careerTitle,
        });

        setLastRecommendation(result.data);

        const formattedMilestones: RoadmapMilestone[] = result.data.roadmapMilestones.map(
          (item, index) => ({
            id: `ai-m-${Date.now()}-${index}`,
            title: item.title,
            description: item.description,
            estimatedHours: item.estimatedHours,
            phase: item.phase,
            completed: false,
          }),
        );

        onApplyRoadmap(result.data.careerTitle, formattedMilestones);

        if (result.error) {
          setAiNotice(result.error);
        }
      } catch {
        setAiNotice('Unable to generate an AI roadmap right now. Please try again.');
      } finally {
        setIsGeneratingRoadmap(false);
      }
    },
    [studentName, major, skills, careerTitle, onApplyRoadmap],
  );

  const sendMentorMessage = useCallback(
    async (rawMessage: string): Promise<boolean> => {
      const validation = validateChatMessage(rawMessage);
      if (!validation.valid) {
        setAiNotice(validation.error ?? 'Please enter a valid message.');
        return false;
      }

      setAiNotice(null);
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: validation.sanitized,
        timestamp: new Date().toISOString(),
      };
      onAppendMessage(userMessage);
      setIsSendingChat(true);

      try {
        const result = await fetchAiMentorReply({
          message: validation.sanitized,
          careerTitle,
          skills,
          completedMilestones,
          totalMilestones,
        });

        const actionsText =
          result.data.suggestedActions.length > 0
            ? `\n\nNext steps: ${result.data.suggestedActions.join(' • ')}`
            : '';

        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: `${result.data.reply}${actionsText}`,
          timestamp: new Date().toISOString(),
          isError: result.usedFallback,
        };
        onAppendMessage(assistantMessage);

        if (result.error) {
          setAiNotice(result.error);
        }

        return true;
      } catch {
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: 'Something went wrong reaching your AI mentor. Please try again in a moment.',
          timestamp: new Date().toISOString(),
          isError: true,
        };
        onAppendMessage(errorMessage);
        setAiNotice('Unable to send message right now.');
        return false;
      } finally {
        setIsSendingChat(false);
      }
    },
    [careerTitle, skills, completedMilestones, totalMilestones, onAppendMessage],
  );

  return {
    isGeneratingRoadmap,
    isSendingChat,
    aiNotice,
    lastRecommendation,
    clearNotice,
    generateAiRoadmap,
    sendMentorMessage,
  };
}
