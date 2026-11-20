import { useState, useEffect, useCallback } from 'react';
import {
  UserLearningProgress,
  PracticeDifficulty,
  QuizAttemptResult,
} from '@/types/learningTypes';
import { LEARNING_SUBJECTS } from '@/lib/learningData';
import { fetchApi } from '@/lib/apiClient';

const LEARNING_STORAGE_KEY = 'air_learning_progress_v2';

const DEFAULT_LEARNING_PROGRESS: UserLearningProgress = {
  completedLessonIds: [],
  bookmarkedLessonIds: [],
  inProgressLessonId: null,
  currentStepIndex: 0,
  recentlyAccessedLessonIds: ['cat-percentages', 'ssc-divisibility', 'math-pythagoras'],
  quizScores: {},
  quizHistory: [],
  subjectProgress: {},
  practiceStats: {
    totalAttempted: 0,
    totalCorrect: 0,
    byDifficulty: {
      beginner: { attempted: 0, correct: 0 },
      intermediate: { attempted: 0, correct: 0 },
      advanced: { attempted: 0, correct: 0 },
    },
  },
};

export function useLearningProgress() {
  const [progress, setProgress] = useState<UserLearningProgress>(() => {
    try {
      const stored = localStorage.getItem(LEARNING_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_LEARNING_PROGRESS,
          ...parsed,
          practiceStats: {
            ...DEFAULT_LEARNING_PROGRESS.practiceStats,
            ...(parsed.practiceStats || {}),
          },
        };
      }
    } catch (e) {
      console.warn('Failed to load learning progress from localStorage:', e);
    }
    return DEFAULT_LEARNING_PROGRESS;
  });

  // Recalculate subject progress percentage
  const updateSubjectProgress = useCallback((completedIds: string[]) => {
    const updatedMap: Record<string, number> = {};

    LEARNING_SUBJECTS.forEach((subject) => {
      const totalLessons = subject.lessons.length;
      if (totalLessons === 0) return;
      const completedCount = subject.lessons.filter((l) => completedIds.includes(l.id)).length;
      updatedMap[subject.id] = Math.round((completedCount / totalLessons) * 100);
    });

    return updatedMap;
  }, []);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('Failed to save learning progress to localStorage:', e);
    }
  }, [progress]);

  // Synchronize on mount with remote quiz history and progress
  useEffect(() => {
    let isMounted = true;
    async function syncRemoteLearning() {
      try {
        const [attemptsRes, progressRes] = await Promise.all([
          fetchApi<any[]>('/learning/quizzes/attempts'),
          fetchApi<any[]>('/learning/progress'),
        ]);

        if (!isMounted) return;

        setProgress((prev) => {
          let updatedHistory = [...(prev.quizHistory || [])];
          const updatedScores = { ...prev.quizScores };

          if (attemptsRes.success && Array.isArray(attemptsRes.data)) {
            const remoteHistory: QuizAttemptResult[] = attemptsRes.data.map((att: any) => ({
              quizId: att.quizId || att.id,
              quizTitle: att.quizTitle,
              subjectId: att.subjectTitle,
              category: att.category,
              score: att.score,
              total: att.totalQuestions || att.total,
              percentage: att.percentage,
              timeSpentSeconds: att.timeSpent || att.timeSpentSeconds || 0,
              weakTopics: typeof att.weakTopics === 'string' ? JSON.parse(att.weakTopics) : att.weakTopics || [],
              date: att.completedAt || att.date || new Date().toISOString(),
              detailedReview: [],
            }));

            // Merge unique attempts by timestamp/id
            const existingIds = new Set(updatedHistory.map((h) => `${h.quizId}-${h.date}`));
            remoteHistory.forEach((rh) => {
              const key = `${rh.quizId}-${rh.date}`;
              if (!existingIds.has(key)) {
                updatedHistory.push(rh);
                existingIds.add(key);
              }
              if (!updatedScores[rh.quizId] || new Date(rh.date).getTime() > new Date(updatedScores[rh.quizId].date).getTime()) {
                updatedScores[rh.quizId] = {
                  score: rh.score,
                  total: rh.total,
                  percentage: rh.percentage,
                  date: rh.date,
                };
              }
            });
            updatedHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          }

          let completedLessons = [...prev.completedLessonIds];
          if (progressRes.success && Array.isArray(progressRes.data)) {
            progressRes.data.forEach((p: any) => {
              if (p.completionStatus === 'completed' && !completedLessons.includes(p.topic)) {
                completedLessons.push(p.topic);
              }
            });
          }

          const newSubjectProgress = updateSubjectProgress(completedLessons);

          return {
            ...prev,
            quizHistory: updatedHistory.slice(0, 50),
            quizScores: updatedScores,
            completedLessonIds: completedLessons,
            subjectProgress: newSubjectProgress,
          };
        });
      } catch (err) {
        console.warn('Learning progress sync fallback to localStorage:', err);
      }
    }

    syncRemoteLearning();
    return () => {
      isMounted = false;
    };
  }, [updateSubjectProgress]);

  const markLessonComplete = useCallback(
    (lessonId: string, quizScore?: { score: number; total: number }) => {
      setProgress((prev) => {
        const newCompleted = prev.completedLessonIds.includes(lessonId)
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId];

        const updatedScores = { ...prev.quizScores };
        if (quizScore) {
          updatedScores[lessonId] = {
            score: quizScore.score,
            total: quizScore.total,
            percentage: Math.round((quizScore.score / quizScore.total) * 100),
            date: new Date().toISOString(),
          };
        }

        const newSubjectProgress = updateSubjectProgress(newCompleted);

        // Asynchronously update topic progress in backend
        fetchApi('/learning/progress', {
          method: 'POST',
          body: JSON.stringify({
            topic: lessonId,
            category: 'academic',
            completionStatus: 'completed',
            score: quizScore ? Math.round((quizScore.score / quizScore.total) * 100) : 100,
          }),
        }).catch(() => {});

        return {
          ...prev,
          completedLessonIds: newCompleted,
          inProgressLessonId: null,
          quizScores: updatedScores,
          subjectProgress: newSubjectProgress,
        };
      });
    },
    [updateSubjectProgress]
  );

  const recordQuizAttempt = useCallback((result: QuizAttemptResult) => {
    setProgress((prev) => {
      const history = [result, ...(prev.quizHistory || [])].slice(0, 50);
      return {
        ...prev,
        quizHistory: history,
        quizScores: {
          ...prev.quizScores,
          [result.quizId]: {
            score: result.score,
            total: result.total,
            percentage: result.percentage,
            date: result.date,
          },
        },
      };
    });

    // Asynchronously synchronize with backend database
    fetchApi('/learning/quizzes/attempts', {
      method: 'POST',
      body: JSON.stringify({
        quizId: result.quizId,
        quizTitle: result.quizTitle,
        subjectTitle: result.subjectId,
        category: result.category,
        score: result.score,
        totalQuestions: result.total,
        percentage: result.percentage,
        timeSpentSeconds: result.timeSpentSeconds,
        weakTopics: result.weakTopics || [],
      }),
    }).catch(() => {
      // Graceful offline fallback
    });
  }, []);

  const setLessonInProgress = useCallback((lessonId: string, stepIndex: number = 0) => {
    setProgress((prev) => {
      const recent = [lessonId, ...prev.recentlyAccessedLessonIds.filter((id) => id !== lessonId)].slice(
        0,
        6
      );
      return {
        ...prev,
        inProgressLessonId: lessonId,
        currentStepIndex: stepIndex,
        recentlyAccessedLessonIds: recent,
      };
    });
  }, []);

  const recordPracticeResult = useCallback(
    (difficulty: PracticeDifficulty, isCorrect: boolean) => {
      setProgress((prev) => {
        const diffStats = prev.practiceStats.byDifficulty[difficulty] || { attempted: 0, correct: 0 };
        return {
          ...prev,
          practiceStats: {
            totalAttempted: prev.practiceStats.totalAttempted + 1,
            totalCorrect: prev.practiceStats.totalCorrect + (isCorrect ? 1 : 0),
            byDifficulty: {
              ...prev.practiceStats.byDifficulty,
              [difficulty]: {
                attempted: diffStats.attempted + 1,
                correct: diffStats.correct + (isCorrect ? 1 : 0),
              },
            },
          },
        };
      });
    },
    []
  );

  const toggleBookmark = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const isBookmarked = prev.bookmarkedLessonIds?.includes(lessonId);
      const updated = isBookmarked
        ? prev.bookmarkedLessonIds.filter((id) => id !== lessonId)
        : [...(prev.bookmarkedLessonIds || []), lessonId];
      return {
        ...prev,
        bookmarkedLessonIds: updated,
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(DEFAULT_LEARNING_PROGRESS);
    try {
      localStorage.removeItem(LEARNING_STORAGE_KEY);
    } catch (e) {
      console.warn('Failed to clear learning storage', e);
    }
  }, []);

  return {
    progress,
    markLessonComplete,
    recordQuizAttempt,
    setLessonInProgress,
    recordPracticeResult,
    toggleBookmark,
    resetAllProgress,
  };
}
