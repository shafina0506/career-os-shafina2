import {lazy, Suspense, useCallback, useMemo, useState} from 'react';
import {ASSESSMENT_QUESTIONS} from './constants/assessment';
import {AssessmentView} from './components/AssessmentView';
import {DailyTasksCard} from './components/DailyTasksCard';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Header} from './components/Header';
import {StudentStatusBar} from './components/StudentStatusBar';
import {useGeminiMentor} from './hooks/useGeminiMentor';
import {usePathPilotState} from './hooks/usePathPilotState';
import type {ActiveTab} from './types';

const CareerExplorerView = lazy(() => import('./components/CareerExplorerView'));
const RoadmapView = lazy(() => import('./components/RoadmapView'));
const OpportunitiesView = lazy(() => import('./components/OpportunitiesView'));
const MentorChatView = lazy(() => import('./components/MentorChatView'));

function ViewLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500"
    >
      Loading workspace view...
    </div>
  );
}

/**
 * Root PathPilot application shell coordinating navigation, state hooks, lazy views, and ErrorBoundary.
 */
export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('assessment');

  const {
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
  } = usePathPilotState();

  const {
    isGeneratingRoadmap,
    isSendingChat,
    aiNotice,
    clearNotice,
    generateAiRoadmap,
    sendMentorMessage,
  } = useGeminiMentor({
    studentName: state.profile.name,
    major: state.profile.major,
    skills: state.profile.skills,
    careerTitle: selectedCareer?.title ?? recommendedCareer?.title,
    completedMilestones: roadmapProgress.completedCount,
    totalMilestones: roadmapProgress.totalCount,
    onAppendMessage: appendChatMessage,
    onApplyRoadmap: applyAiRoadmap,
  });

  const assessmentSummary = useMemo(() => {
    const entries = ASSESSMENT_QUESTIONS.map((q) => {
      const answerId = state.assessmentAnswers[q.id];
      const option = q.options.find((opt) => opt.id === answerId);
      return option ? `${q.category}: ${option.label}` : null;
    }).filter((entry): entry is string => entry !== null);

    return entries.length > 0
      ? entries.join(' | ')
      : 'Student is exploring software, data, and product career tracks.';
  }, [state.assessmentAnswers]);

  const handleGenerateAiRoadmap = useCallback(() => {
    void generateAiRoadmap(assessmentSummary).then(() => {
      setActiveTab('roadmap');
    });
  }, [generateAiRoadmap, assessmentSummary]);

  const handleSelectTab = useCallback(
    (tab: ActiveTab) => {
      clearNotice();
      setActiveTab(tab);
    },
    [clearNotice],
  );

  const handleReset = useCallback(() => {
    clearNotice();
    resetAllState();
    setActiveTab('assessment');
  }, [clearNotice, resetAllState]);

  return (
    <ErrorBoundary onReset={handleReset}>
      <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
        <Header
          activeTab={activeTab}
          isDemoMode={state.isDemoMode}
          onSelectTab={handleSelectTab}
          onLoadDemo={loadDemoStudent}
        />

        <StudentStatusBar
          studentName={state.profile.name}
          major={state.profile.major}
          careerTitle={selectedCareer?.title ?? null}
          roadmapPercentage={roadmapProgress.percentage}
          currentStreak={state.streak.currentStreak}
          isDemoMode={state.isDemoMode}
          onReset={handleReset}
        />

        <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Suspense fallback={<ViewLoadingFallback />}>
              {activeTab === 'assessment' && (
                <AssessmentView
                  profile={state.profile}
                  answers={state.assessmentAnswers}
                  progress={assessmentProgress}
                  recommendedCareer={recommendedCareer}
                  onUpdateProfile={updateProfileField}
                  onAddSkill={addSkill}
                  onRemoveSkill={removeSkill}
                  onAnswerQuestion={answerQuestion}
                  onContinueToCareers={() => handleSelectTab('careers')}
                />
              )}

              {activeTab === 'careers' && (
                <CareerExplorerView
                  studentSkills={state.profile.skills}
                  selectedCareerId={state.selectedCareerId}
                  recommendedCareer={recommendedCareer}
                  skillGap={skillGap}
                  isGeneratingRoadmap={isGeneratingRoadmap}
                  aiNotice={aiNotice}
                  onSelectCareer={selectCareer}
                  onGenerateAiRoadmap={handleGenerateAiRoadmap}
                  onOpenRoadmap={() => handleSelectTab('roadmap')}
                />
              )}

              {activeTab === 'roadmap' && (
                <RoadmapView
                  selectedCareer={selectedCareer}
                  milestones={state.roadmap}
                  progress={roadmapProgress}
                  onToggleMilestone={toggleMilestone}
                  onGoToCareers={() => handleSelectTab('careers')}
                />
              )}

              {activeTab === 'opportunities' && <OpportunitiesView />}

              {activeTab === 'mentor' && (
                <MentorChatView
                  messages={state.chatMessages}
                  isSending={isSendingChat}
                  aiNotice={aiNotice}
                  onSendMessage={sendMentorMessage}
                />
              )}
            </Suspense>
          </div>

          <div className="lg:col-span-4">
            <DailyTasksCard
              tasks={state.dailyTasks}
              streak={state.streak}
              onToggleTask={toggleDailyTask}
            />
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
}
