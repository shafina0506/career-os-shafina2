/**
 * Supported navigation views within PathPilot.
 */
export type ActiveTab = 'assessment' | 'careers' | 'roadmap' | 'opportunities' | 'mentor';

/**
 * Category classification for curated student opportunities.
 */
export type OpportunityCategory = 'internship' | 'hackathon' | 'scholarship' | 'fellowship';

/**
 * Filter options for opportunity listings.
 */
export type OpportunityFilterCategory = 'all' | OpportunityCategory;

/**
 * Work modality for an opportunity.
 */
export type WorkMode = 'remote' | 'hybrid' | 'onsite';

/**
 * Represents a single option within an assessment question.
 */
export interface AssessmentOption {
  id: string;
  label: string;
  weightTags: string[];
}

/**
 * Represents a career-discovery assessment question.
 */
export interface AssessmentQuestion {
  id: string;
  prompt: string;
  category: string;
  options: AssessmentOption[];
}

/**
 * Student profile metadata and declared skills.
 */
export interface StudentProfile {
  name: string;
  major: string;
  year: string;
  skills: string[];
  interests: string[];
}

/**
 * Career path option with skill requirements and outlook metrics.
 */
export interface CareerTrack {
  id: string;
  title: string;
  summary: string;
  salaryRange: string;
  growthOutlook: string;
  requiredSkills: string[];
  recommendedTags: string[];
  defaultMilestones: RoadmapMilestone[];
}

/**
 * Single milestone step in a student's learning roadmap.
 */
export interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  phase: 'Foundation' | 'Build' | 'Launch';
  completed: boolean;
}

/**
 * Daily habit task contributing to the student's study streak.
 */
export interface DailyTask {
  id: string;
  title: string;
  minutes: number;
  completed: boolean;
}

/**
 * Streak tracking metadata for daily consistency.
 */
export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
}

/**
 * Curated career or learning opportunity for students.
 */
export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  workMode: WorkMode;
  deadline: string;
  stipendOrAward: string;
  requiredSkills: string[];
  url: string;
}

/**
 * Filter criteria applied to the opportunities directory.
 */
export interface OpportunityFilters {
  category: OpportunityFilterCategory;
  workMode: 'all' | WorkMode;
  searchQuery: string;
}

/**
 * Result of analyzing the gap between student skills and a target career.
 */
export interface SkillGapReport {
  matchedSkills: string[];
  missingSkills: string[];
  matchPercentage: number;
  prioritySkill: string | null;
}

/**
 * Single message in the AI Mentor chat transcript.
 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
}

/**
 * Structured AI career recommendation returned by Gemini.
 */
export interface AiCareerRecommendation {
  careerTitle: string;
  rationale: string;
  prioritySkills: string[];
  roadmapMilestones: Array<{
    title: string;
    description: string;
    estimatedHours: number;
    phase: 'Foundation' | 'Build' | 'Launch';
  }>;
}

/**
 * Structured AI mentor reply returned by Gemini.
 */
export interface AiMentorReply {
  reply: string;
  suggestedActions: string[];
}

/**
 * Complete persisted application state stored in localStorage.
 */
export interface PathPilotState {
  version: number;
  isDemoMode: boolean;
  profile: StudentProfile;
  assessmentAnswers: Record<string, string>;
  selectedCareerId: string | null;
  roadmap: RoadmapMilestone[];
  dailyTasks: DailyTask[];
  streak: StreakState;
  chatMessages: ChatMessage[];
}
