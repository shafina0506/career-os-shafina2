import {useCallback, useEffect, useMemo, useState} from 'react';
import {ASSESSMENT_QUESTIONS} from '../constants/assessment';
import {CAREER_TRACKS} from '../constants/careers';
import {createDemoStudentState, createInitialState} from '../constants/demoStudent';
import type {CareerTrack, ChatMessage, PathPilotState, RoadmapMilestone} from '../types';
import {calculateAssessmentProgress, calculateRoadmapProgress} from '../utils/progress';
import {calculateSkillGap, recommendCareerFromAssessment} from '../utils/skillGap';
import {loadAppState, resetAppState, saveAppState} from '../utils/storage';
import {formatDateKey, toggleDailyTaskAndUpdateStreak} from '../utils/streak';
import {validateSkillInput, validateStudentName} from '../utils/validation';

/**
 * Return value exposed by the usePathPilotState hook.
 */
export interface UsePathPilotStateReturn {
  state: PathPilotState;
  selectedCareer: CareerTrack | null;
  recommendedCareer: CareerTrack | null;
  assessmentProgress: ReturnType<typeof calculateAssessmentProgress>;
  roadmapProgress: ReturnType<typeof calculateRoadmapProgress>;
  skillGap: ReturnType<typeof calculateSkillGap> | null;
  answerQuestion: (questionId: string, optionId: string) => void;
  updateProfileField: (field: 'name' | 'major' | 'year', value: string) => string | null;
  addSkill: (rawSkill: string) => string | null;
  removeSkill: (skillToRemove: string) => void;
  selectCareer: (careerId: string) => void;
  toggleMilestone: (milestoneId: string) => void;
  applyAiRoadmap: (careerTitle: string, milestones: RoadmapMilestone[]) => void;
  toggleDailyTask: (taskId: string) => void;
  appendChatMessage: (message: ChatMessage) => void;
  loadDemoStudent: () => void;
  resetAllState: () => void;
}

/**
 * Central state management hook for PathPilot with automatic localStorage persistence,
 * derived progress/skill-gap selectors, demo mode, and reset controls.
 *
 * @returns State object and memoized action handlers.
 */
export function usePathPilotState(): UsePathPilotStateReturn {
  const [state, setState] = useState<PathPilotState>(() => loadAppState(createInitialState()));

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const selectedCareer = useMemo(
    () => CAREER_TRACKS.find((career) => career.id === state.selectedCareerId) ?? null,
    [state.selectedCareerId],
  );

  const recommendedCareer = useMemo(
    () =>
      recommendCareerFromAssessment(
        state.assessmentAnswers,
        ASSESSMENT_QUESTIONS,
        CAREER_TRACKS,
        state.profile.skills,
      ),
    [state.assessmentAnswers, state.profile.skills],
  );

  const assessmentProgress = useMemo(
    () => calculateAssessmentProgress(state.assessmentAnswers, ASSESSMENT_QUESTIONS.length),
    [state.assessmentAnswers],
  );

  const roadmapProgress = useMemo(() => calculateRoadmapProgress(state.roadmap), [state.roadmap]);

  const skillGap = useMemo(() => {
    if (!selectedCareer) {
      return null;
    }
    return calculateSkillGap(state.profile.skills, selectedCareer.requiredSkills);
  }, [selectedCareer, state.profile.skills]);

  const answerQuestion = useCallback((questionId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      assessmentAnswers: {
        ...prev.assessmentAnswers,
        [questionId]: optionId,
      },
    }));
  }, []);

  const updateProfileField = useCallback(
    (field: 'name' | 'major' | 'year', value: string): string | null => {
      if (field === 'name') {
        const check = validateStudentName(value);
        if (!check.valid && value.trim().length > 0) {
          return check.error ?? 'Invalid name.';
        }
        setState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            name: check.sanitized,
          },
        }));
        return null;
      }

      const sanitized = value.replace(/[<>]/g, '').slice(0, 80);
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          [field]: sanitized,
        },
      }));
      return null;
    },
    [],
  );

  const addSkill = useCallback((rawSkill: string): string | null => {
    const check = validateSkillInput(rawSkill);
    if (!check.valid) {
      return check.error ?? 'Invalid skill name.';
    }

    setState((prev) => {
      const exists = prev.profile.skills.some(
        (existing) => existing.toLowerCase() === check.sanitized.toLowerCase(),
      );
      if (exists) {
        return prev;
      }
      return {
        ...prev,
        profile: {
          ...prev.profile,
          skills: [...prev.profile.skills, check.sanitized],
        },
      };
    });
    return null;
  }, []);

  const removeSkill = useCallback((skillToRemove: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: prev.profile.skills.filter((skill) => skill !== skillToRemove),
      },
    }));
  }, []);

  const selectCareer = useCallback((careerId: string) => {
    const target = CAREER_TRACKS.find((career) => career.id === careerId);
    if (!target) {
      return;
    }

    setState((prev) => ({
      ...prev,
      selectedCareerId: target.id,
      roadmap: target.defaultMilestones.map((milestone) => ({...milestone})),
    }));
  }, []);

  const toggleMilestone = useCallback((milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((milestone) =>
        milestone.id === milestoneId ? {...milestone, completed: !milestone.completed} : milestone,
      ),
    }));
  }, []);

  const applyAiRoadmap = useCallback((careerTitle: string, milestones: RoadmapMilestone[]) => {
    const matchingTrack = CAREER_TRACKS.find(
      (track) => track.title.toLowerCase() === careerTitle.toLowerCase(),
    );

    setState((prev) => ({
      ...prev,
      selectedCareerId: matchingTrack?.id ?? prev.selectedCareerId ?? CAREER_TRACKS[0].id,
      roadmap: milestones,
    }));
  }, []);

  const toggleDailyTask = useCallback((taskId: string) => {
    const todayKey = formatDateKey();
    setState((prev) => {
      const {tasks, streak} = toggleDailyTaskAndUpdateStreak(
        prev.dailyTasks,
        taskId,
        prev.streak,
        todayKey,
      );
      return {
        ...prev,
        dailyTasks: tasks,
        streak,
      };
    });
  }, []);

  const appendChatMessage = useCallback((message: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, message],
    }));
  }, []);

  const loadDemoStudent = useCallback(() => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    setState(createDemoStudentState(formatDateKey(yesterday)));
  }, []);

  const resetAllState = useCallback(() => {
    const fresh = resetAppState(createInitialState());
    setState(fresh);
  }, []);

  return {
    state,
    selectedCareer,
    recommendedCareer,
    assessmentProgress,
    roadmapProgress,
    skillGap,
    answerQuestion,
    updateProfileField,
    addSkill,
    removeSkill,
    selectCareer,
    toggleMilestone,
    applyAiRoadmap,
    toggleDailyTask,
    appendChatMessage,
    loadDemoStudent,
    resetAllState,
  };
}
