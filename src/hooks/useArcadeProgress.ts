import { useState, useEffect, useCallback } from 'react';
import {
  ArcadeGameId,
  ArcadeUserProgress,
  ArcadeGameRecord,
} from '@/types/arcadeTypes';
import { fetchApi } from '@/lib/apiClient';

const ARCADE_STORAGE_KEY = 'air_arcade_progress_v1';

const INITIAL_RECORDS: Record<ArcadeGameId, ArcadeGameRecord> = {
  'math-blaster': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
  'space-quest': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
  'word-builder': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
  'smart-sort': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
  'pattern-detective': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
  'memory-match': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
  'science-lab': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
  'knowledge-treasure-hunt': { highScore: 0, starsUnlocked: 0, timesPlayed: 0, lastPlayed: '', accuracyPercentage: 0, completedLevels: 0 },
};

const DEFAULT_ARCADE_PROGRESS: ArcadeUserProgress = {
  totalPoints: 0,
  totalStars: 0,
  recentGames: ['math-blaster', 'space-quest'],
  records: INITIAL_RECORDS,
  achievements: {
    'first-blood': false,
    sharpshooter: false,
    'cosmic-explorer': false,
    'speed-demon': false,
    'all-star': false,
  },
};

export function useArcadeProgress() {
  const [progress, setProgress] = useState<ArcadeUserProgress>(() => {
    try {
      const stored = localStorage.getItem(ARCADE_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_ARCADE_PROGRESS,
          ...parsed,
          records: {
            ...INITIAL_RECORDS,
            ...(parsed.records || {}),
          },
          achievements: {
            ...DEFAULT_ARCADE_PROGRESS.achievements,
            ...(parsed.achievements || {}),
          },
        };
      }
    } catch (e) {
      console.warn('Failed to load arcade progress from storage:', e);
    }
    return DEFAULT_ARCADE_PROGRESS;
  });

  // On mount, sync with backend arcade personal-bests & achievements if available
  useEffect(() => {
    let isMounted = true;
    async function syncBackendData() {
      try {
        const [bestsRes, achRes] = await Promise.all([
          fetchApi<Record<string, any>>('/learning/arcade/personal-bests'),
          fetchApi<any[]>('/learning/achievements/mine'),
        ]);

        if (!isMounted) return;

        if (bestsRes.success && bestsRes.data) {
          const backendBests = bestsRes.data;
          setProgress((prev) => {
            const updatedRecords = { ...prev.records };
            Object.keys(backendBests).forEach((gameKey) => {
              const gId = gameKey as ArcadeGameId;
              if (updatedRecords[gId]) {
                const b = backendBests[gameKey];
                updatedRecords[gId] = {
                  ...updatedRecords[gId],
                  highScore: Math.max(updatedRecords[gId].highScore, b.highScore || 0),
                  starsUnlocked: Math.max(updatedRecords[gId].starsUnlocked, b.bestStars || 0),
                  timesPlayed: Math.max(updatedRecords[gId].timesPlayed, b.timesPlayed || 0),
                  accuracyPercentage: Math.max(updatedRecords[gId].accuracyPercentage, b.bestAccuracy || 0),
                  lastPlayed: b.lastPlayed || updatedRecords[gId].lastPlayed,
                };
              }
            });

            const totalStars = Object.values(updatedRecords).reduce((acc, r) => acc + r.starsUnlocked, 0);
            const totalPoints = Object.values(updatedRecords).reduce((acc, r) => acc + r.highScore, 0);

            const updatedAchievements = { ...prev.achievements };
            if (achRes.success && Array.isArray(achRes.data)) {
              achRes.data.forEach((ach) => {
                if (ach.id in updatedAchievements) {
                  updatedAchievements[ach.id] = true;
                }
              });
            }

            return {
              ...prev,
              totalPoints,
              totalStars,
              records: updatedRecords,
              achievements: updatedAchievements,
            };
          });
        }
      } catch (err) {
        console.warn('Arcade background sync fallback to localStorage:', err);
      }
    }

    syncBackendData();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ARCADE_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('Failed to save arcade progress to storage:', e);
    }
  }, [progress]);

  const saveGameScore = useCallback(
    (
      gameId: ArcadeGameId,
      scoreOrStats: number | { score: number; stars: 0 | 1 | 2 | 3; accuracy: number; [key: string]: any },
      starsParam?: number,
      accuracyParam?: number,
      levelsCompleted: number = 1
    ) => {
      let score = 0;
      let stars = 0;
      let accuracy = 0;

      if (typeof scoreOrStats === 'object') {
        score = scoreOrStats.score || 0;
        stars = scoreOrStats.stars || 0;
        accuracy = scoreOrStats.accuracy || 0;
      } else {
        score = scoreOrStats;
        stars = starsParam || 0;
        accuracy = accuracyParam || 0;
      }

      // Optimistically update local state immediately
      setProgress((prev) => {
        const currentRecord = prev.records[gameId] || INITIAL_RECORDS[gameId];
        const newHighScore = Math.max(currentRecord.highScore, score);
        const newStars = Math.max(currentRecord.starsUnlocked, stars);
        const newTimesPlayed = currentRecord.timesPlayed + 1;

        const updatedRecord: ArcadeGameRecord = {
          highScore: newHighScore,
          starsUnlocked: newStars,
          timesPlayed: newTimesPlayed,
          lastPlayed: new Date().toISOString(),
          accuracyPercentage: Math.max(currentRecord.accuracyPercentage, accuracy),
          completedLevels: Math.max(currentRecord.completedLevels, levelsCompleted),
        };

        const recent = [gameId, ...prev.recentGames.filter((g) => g !== gameId)].slice(0, 4);

        // Check achievements locally
        const achievements = { ...prev.achievements };
        achievements['first-blood'] = true;
        if (accuracy >= 100) achievements['sharpshooter'] = true;
        if (gameId === 'space-quest' && levelsCompleted >= 3) achievements['cosmic-explorer'] = true;

        const totalStars = Object.values({ ...prev.records, [gameId]: updatedRecord }).reduce(
          (acc, r) => acc + r.starsUnlocked,
          0
        );

        if (totalStars >= 24) achievements['all-star'] = true;

        const totalPoints = Object.values({ ...prev.records, [gameId]: updatedRecord }).reduce(
          (acc, r) => acc + r.highScore,
          0
        );

        return {
          ...prev,
          totalPoints,
          totalStars,
          recentGames: recent,
          records: {
            ...prev.records,
            [gameId]: updatedRecord,
          },
          achievements,
        };
      });

      // Asynchronously post to backend API for persistence and server-side achievements
      fetchApi('/learning/arcade/scores', {
        method: 'POST',
        body: JSON.stringify({
          gameId,
          score,
          stars: Math.max(1, stars),
          accuracy,
        }),
      }).then((res) => {
        if (res.success && res.data?.newlyAwardedAchievements?.length > 0) {
          setProgress((prev) => {
            const nextAchievements = { ...prev.achievements };
            res.data.newlyAwardedAchievements.forEach((ach: any) => {
              if (ach.id in nextAchievements) {
                nextAchievements[ach.id] = true;
              }
            });
            return {
              ...prev,
              achievements: nextAchievements,
            };
          });
        }
      }).catch((e) => {
        console.warn('Backend arcade score persistence offline fallback:', e);
      });
    },
    []
  );

  return {
    progress,
    saveGameScore,
    getGameStats: (gameId: ArcadeGameId) => {
      const rec = progress.records[gameId] || INITIAL_RECORDS[gameId];
      return {
        highScore: rec.highScore,
        stars: rec.starsUnlocked,
        timesPlayed: rec.timesPlayed,
        accuracy: rec.accuracyPercentage,
      };
    },
    isUnlocked: (_gameId: ArcadeGameId) => true,
    resetProgress: () => setProgress(DEFAULT_ARCADE_PROGRESS),
  };
}
