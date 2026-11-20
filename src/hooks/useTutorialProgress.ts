import { useState, useEffect, useCallback } from 'react';
import { UserTutorialProgress } from '@/types/tutorialTypes';

const TUTORIAL_STORAGE_KEY = 'air_tutorial_progress_v1';

const DEFAULT_PROGRESS: UserTutorialProgress = {
  completedLessonIds: [],
  activeLessonId: 'gs-1',
  lastVisitedCategory: 'getting-started',
  activeStepIndex: 0,
};

export function useTutorialProgress() {
  const [progress, setProgress] = useState<UserTutorialProgress>(() => {
    try {
      const stored = localStorage.getItem(TUTORIAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed.completedLessonIds)) {
          return {
            ...DEFAULT_PROGRESS,
            ...parsed,
          };
        }
      }
    } catch (e) {
      console.warn('Failed to load tutorial progress from localStorage:', e);
    }
    return DEFAULT_PROGRESS;
  });

  // Save to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('Failed to save tutorial progress to localStorage:', e);
    }
  }, [progress]);

  const markLessonComplete = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) {
        return prev;
      }
      return {
        ...prev,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
      };
    });
  }, []);

  const setActiveLesson = useCallback(
    (lessonId: string, categoryId?: any, stepIndex: number = 0) => {
      setProgress((prev) => ({
        ...prev,
        activeLessonId: lessonId,
        lastVisitedCategory: categoryId || prev.lastVisitedCategory,
        activeStepIndex: stepIndex,
      }));
    },
    []
  );

  const resetLesson = useCallback((lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLessonIds: prev.completedLessonIds.filter((id) => id !== lessonId),
      activeStepIndex: 0,
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(TUTORIAL_STORAGE_KEY);
    } catch (e) {
      // ignore
    }
  }, []);

  return {
    progress,
    markLessonComplete,
    setActiveLesson,
    resetLesson,
    resetAllProgress,
    isLessonCompleted: (lessonId: string) =>
      progress.completedLessonIds.includes(lessonId),
  };
}
