import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Play,
  CheckCircle2,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { TUTORIAL_CATEGORIES } from '@/lib/tutorialData';
import { TutorialCategory, TutorialLesson } from '@/types/tutorialTypes';
import { useTutorialProgress } from '@/hooks/useTutorialProgress';
import { TutorialCategoryCard } from './TutorialCategoryCard';
import { TutorialLessonExperience } from './TutorialLessonExperience';
import { PracticeMode } from './PracticeMode';
import { GestiGuide } from './GestiGuide';
import { Badge } from '@/components/ui';

interface TutorialHomeProps {
  onBackToDashboard?: () => void;
  onOpenCalculator?: () => void;
}

/**
 * Main Interactive Tutorial Centre Page.
 * Manages category overview, guided lesson execution, and Practice Mode navigation.
 */
export const TutorialHome: React.FC<TutorialHomeProps> = ({
  onOpenCalculator,
}) => {
  const {
    progress,
    markLessonComplete,
    setActiveLesson,
    resetLesson,
    isLessonCompleted,
  } = useTutorialProgress();

  const [activeView, setActiveView] = useState<'categories' | 'lesson' | 'practice'>('categories');
  const [selectedCategory, setSelectedCategory] = useState<TutorialCategory | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<TutorialLesson | null>(null);

  // Total lessons in the curriculum
  const totalCurriculumLessons = TUTORIAL_CATEGORIES.reduce(
    (acc, cat) => acc + cat.lessons.length,
    0
  );
  const totalCompleted = progress.completedLessonIds.length;
  const overallPercent = Math.round((totalCompleted / totalCurriculumLessons) * 100);

  // Handler for category selection
  const handleSelectCategory = (category: TutorialCategory) => {
    setSelectedCategory(category);
    // Find first uncompleted lesson, or the first lesson
    const nextLesson =
      category.lessons.find((l) => !isLessonCompleted(l.id)) ||
      category.lessons[0];
    setSelectedLesson(nextLesson);
    setActiveView('lesson');
    setActiveLesson(nextLesson.id, category.id, 0);
  };

  // Continue Learning action for the last visited / next uncompleted lesson
  const handleContinueLearning = () => {
    // Look for first uncompleted lesson across all categories
    for (const cat of TUTORIAL_CATEGORIES) {
      for (const lesson of cat.lessons) {
        if (!isLessonCompleted(lesson.id)) {
          setSelectedCategory(cat);
          setSelectedLesson(lesson);
          setActiveView('lesson');
          setActiveLesson(lesson.id, cat.id, 0);
          return;
        }
      }
    }
    // If all completed, open first lesson
    setSelectedCategory(TUTORIAL_CATEGORIES[0]);
    setSelectedLesson(TUTORIAL_CATEGORIES[0].lessons[0]);
    setActiveView('lesson');
  };

  // Handler for completing the active lesson
  const handleLessonCompleted = () => {
    if (selectedLesson) {
      markLessonComplete(selectedLesson.id);
    }
    // Return to categories overview with celebratory state
    setActiveView('categories');
  };

  return (
    <div className="space-y-10">
      {/* ======================================================== */}
      {/* VIEW: PRACTICE MODE                                      */}
      {/* ======================================================== */}
      {activeView === 'practice' && (
        <PracticeMode onBackToTutorials={() => setActiveView('categories')} />
      )}

      {/* ======================================================== */}
      {/* VIEW: ACTIVE GUIDED LESSON EXPERIENCE                    */}
      {/* ======================================================== */}
      {activeView === 'lesson' && selectedLesson && selectedCategory && (
        <TutorialLessonExperience
          lesson={selectedLesson}
          categoryTitle={selectedCategory.title}
          isCompleted={isLessonCompleted(selectedLesson.id)}
          initialStepIndex={progress.activeStepIndex || 0}
          onComplete={handleLessonCompleted}
          onRepeat={() => resetLesson(selectedLesson.id)}
          onExit={() => setActiveView('categories')}
        />
      )}

      {/* ======================================================== */}
      {/* VIEW: TUTORIAL CENTRE HOMEPAGE (CATEGORIES OVERVIEW)     */}
      {/* ======================================================== */}
      {activeView === 'categories' && (
        <div className="space-y-10">
          {/* Welcome & Overview Header */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border/80"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="accent">
                  <GraduationCap className="w-3.5 h-3.5 mr-1" />
                  Interactive Tutorial Centre
                </Badge>
                {totalCompleted > 0 && (
                  <Badge variant="success">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    {totalCompleted} of {totalCurriculumLessons} Mastered
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-display">
                Let's Learn AiR.
              </h1>
              <p className="text-sm sm:text-base text-foreground-muted max-w-2xl leading-relaxed">
                Discover how to interact naturally with AiR through gestures, voice and movement.
              </p>
            </div>

            {/* Top Action Buttons (Continue Learning + Practice Sandbox) */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setActiveView('practice')}
                className="px-4 py-2.5 rounded-xl border border-border/80 bg-surface text-foreground text-xs font-bold hover:bg-surface-muted transition-all shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-accent" />
                Practice Mode
              </button>

              <button
                onClick={handleContinueLearning}
                className="px-5 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {totalCompleted > 0 ? 'Continue Learning' : 'Start First Lesson'}
              </button>
            </div>
          </motion.section>

          {/* Gesti Friendly Mascot Tip Banner */}
          <GestiGuide
            message="Welcome to the Tutorial Centre! Pick any learning track below to explore hands-on gestures. You can repeat lessons anytime or enter Practice Mode to sharpen your reflexes."
            subMessage="All progress is saved privately on your device."
          />

          {/* Overall Curriculum Progress Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
                Curriculum Progress
              </span>
              <div className="text-sm font-semibold text-foreground">
                {totalCompleted === totalCurriculumLessons ? (
                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    All Tutorial Tracks Completed!
                  </span>
                ) : (
                  `${totalCompleted} of ${totalCurriculumLessons} Core Lessons Completed (${overallPercent}%)`
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 w-full sm:w-64">
              <div className="flex-1 bg-border/60 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-accent h-full rounded-full transition-all duration-500"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
              <span className="text-xs font-mono font-bold text-foreground-muted">
                {overallPercent}%
              </span>
            </div>
          </div>

          {/* Tutorial Categories Grid */}
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground font-display">
                Guided Learning Tracks
              </h2>
              <p className="text-xs text-foreground-muted">
                Select any modality to begin step-by-step interactive instructions
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {TUTORIAL_CATEGORIES.map((category) => {
                const completedInCat = category.lessons.filter((l) =>
                  isLessonCompleted(l.id)
                ).length;

                return (
                  <TutorialCategoryCard
                    key={category.id}
                    category={category}
                    completedLessonsCount={completedInCat}
                    onSelect={handleSelectCategory}
                  />
                );
              })}
            </div>
          </div>

          {/* Quick Module Navigation Callout */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-sky-50/50 via-surface to-blue-50/30 border border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground font-display">
                Ready to try out what you've learned?
              </h3>
              <p className="text-xs text-foreground-muted">
                Launch the live Mathematical Calculator interface with all 4 modes active.
              </p>
            </div>

            <button
              onClick={onOpenCalculator}
              className="self-start sm:self-auto px-4 py-2 rounded-xl bg-surface border border-accent/40 text-accent hover:bg-accent hover:text-accent-foreground text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              Open Calculator Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
