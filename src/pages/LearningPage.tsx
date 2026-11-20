import React, { useState } from 'react';
import { AppRoute } from '@/hooks/useRouter';
import { LearningDashboard } from '@/components/learning/LearningDashboard';
import { LessonViewer } from '@/components/learning/LessonViewer';
import { LearningPracticeMode } from '@/components/learning/LearningPracticeMode';
import { ExamDashboard } from '@/components/learning/ExamDashboard';
import { QuizInterface } from '@/components/learning/QuizInterface';
import { QuizResults } from '@/components/learning/QuizResults';
import { LearningArcadeDashboard } from '@/components/learning/arcade/LearningArcadeDashboard';
import { useLearningProgress } from '@/hooks/useLearningProgress';
import {
  LearningLesson,
  ExamInfo,
  LearningSubject,
  QuizAttemptResult,
} from '@/types/learningTypes';

interface LearningPageProps {
  onNavigate?: (route: AppRoute) => void;
}

export const LearningPage: React.FC<LearningPageProps> = () => {
  const {
    progress,
    markLessonComplete,
    recordQuizAttempt,
    setLessonInProgress,
    recordPracticeResult,
  } = useLearningProgress();

  // Navigation states
  const [activeLesson, setActiveLesson] = useState<{
    lesson: LearningLesson;
    categoryTitle: string;
  } | null>(null);

  const [selectedExamProgram, setSelectedExamProgram] = useState<ExamInfo | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<{
    title: string;
    subjectTitle: string;
    category: any;
    questions: any[];
    isTimed: boolean;
  } | null>(null);

  const [lastQuizResult, setLastQuizResult] = useState<QuizAttemptResult | null>(null);
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(false);
  const [isArcadeMode, setIsArcadeMode] = useState<boolean>(false);

  // Lesson handlers
  const handleSelectLesson = (lesson: LearningLesson, categoryTitle: string) => {
    setActiveLesson({ lesson, categoryTitle });
    setIsPracticeMode(false);
    setActiveQuiz(null);
    setLastQuizResult(null);
    setLessonInProgress(lesson.id);
  };

  const handleLessonCompleted = (quizScore?: { score: number; total: number }) => {
    if (activeLesson) {
      markLessonComplete(activeLesson.lesson.id, quizScore);
      setActiveLesson(null);
    }
  };

  // Exam Program Handlers
  const handleSelectExamProgram = (exam: ExamInfo) => {
    setSelectedExamProgram(exam);
    setActiveLesson(null);
    setActiveQuiz(null);
    setLastQuizResult(null);
  };

  // Quiz Launcher from Exam Subject
  const handleLaunchExamQuiz = (subject: LearningSubject) => {
    const questions = subject.lessons.flatMap((l) => l.finalQuiz);
    setActiveQuiz({
      title: `${subject.title} Topic Mock Quiz`,
      subjectTitle: subject.title,
      category: subject.categoryType,
      questions: questions.length > 0 ? questions : subject.lessons[0]?.finalQuiz || [],
      isTimed: true,
    });
    setLastQuizResult(null);
  };

  const handleQuizCompleted = (result: QuizAttemptResult) => {
    recordQuizAttempt(result);
    setLastQuizResult(result);
    setActiveQuiz(null);
  };

  const handleRetryQuiz = () => {
    if (lastQuizResult) {
      // Re-launch the same quiz
      const prevResult = lastQuizResult;
      setLastQuizResult(null);
      setActiveQuiz({
        title: prevResult.quizTitle,
        subjectTitle: prevResult.subjectId,
        category: prevResult.category,
        questions: prevResult.detailedReview.map((r) => ({
          id: r.questionId,
          question: r.question,
          options: ['Option A', 'Option B', 'Option C', 'Option D'], // will fallback to question bank
          correctOptionIndex: r.correctOption,
          explanation: r.explanation,
        })),
        isTimed: true,
      });
    }
  };

  // 1. Show Active Lesson Viewer
  if (activeLesson) {
    const isCompleted = progress.completedLessonIds.includes(activeLesson.lesson.id);
    return (
      <LessonViewer
        lesson={activeLesson.lesson}
        categoryTitle={activeLesson.categoryTitle}
        isCompleted={isCompleted}
        onLessonComplete={handleLessonCompleted}
        onExit={() => setActiveLesson(null)}
      />
    );
  }

  // 2. Show Active Touchless Quiz Interface
  if (activeQuiz) {
    return (
      <QuizInterface
        quizTitle={activeQuiz.title}
        category={activeQuiz.category}
        subjectTitle={activeQuiz.subjectTitle}
        questions={activeQuiz.questions}
        isTimed={activeQuiz.isTimed}
        onQuizCompleted={handleQuizCompleted}
        onExit={() => setActiveQuiz(null)}
      />
    );
  }

  // 3. Show Quiz Results Review
  if (lastQuizResult) {
    return (
      <QuizResults
        result={lastQuizResult}
        onRetry={handleRetryQuiz}
        onDone={() => setLastQuizResult(null)}
      />
    );
  }

  // 4. Show Exam Program Dashboard
  if (selectedExamProgram) {
    return (
      <ExamDashboard
        exam={selectedExamProgram}
        completedLessonIds={progress.completedLessonIds}
        onSelectLesson={handleSelectLesson}
        onLaunchExamQuiz={handleLaunchExamQuiz}
        onBack={() => setSelectedExamProgram(null)}
      />
    );
  }

  // 5. Show Practice Arena
  if (isPracticeMode) {
    return (
      <LearningPracticeMode
        onBackToDashboard={() => setIsPracticeMode(false)}
        onRecordResult={recordPracticeResult}
      />
    );
  }

  // 6. Show Learning Arcade
  if (isArcadeMode) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-border/80">
          <button
            onClick={() => setIsArcadeMode(false)}
            className="px-4 py-2 rounded-xl bg-surface border border-border/80 text-foreground font-semibold text-xs hover:bg-surface-muted transition flex items-center gap-2 cursor-pointer"
          >
            ← Back to Learning Dashboard
          </button>
        </div>
        <LearningArcadeDashboard onBackToDashboard={() => setIsArcadeMode(false)} />
      </div>
    );
  }

  // 7. Default: Main Learning Academy Dashboard
  return (
    <LearningDashboard
      completedLessonIds={progress.completedLessonIds}
      recentlyAccessedLessonIds={progress.recentlyAccessedLessonIds}
      onSelectLesson={handleSelectLesson}
      onOpenPractice={() => {
        setIsPracticeMode(true);
        setIsArcadeMode(false);
      }}
      onOpenArcade={() => {
        setIsArcadeMode(true);
        setIsPracticeMode(false);
      }}
      onSelectExamProgram={handleSelectExamProgram}
    />
  );
};
