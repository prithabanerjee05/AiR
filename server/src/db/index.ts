import { PrismaClient } from '@prisma/client';
import {
  User,
  UserPreferences,
  CalculationRecord,
  SavedArtwork,
  QuizAttemptRecord,
  ArcadeScoreRecord,
  QuizRecord,
  LearningProgressRecord,
  LearningDashboardSummary,
} from '../types/index.js';

export const prisma = new PrismaClient();

class DatabaseService {
  // Users
  public async getUsers(): Promise<User[]> {
    const records = await prisma.user.findMany();
    return records.map((u) => ({
      id: u.id,
      email: u.email,
      displayName: u.name,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    }));
  }

  public async findUserById(id: string): Promise<User | null> {
    const u = await prisma.user.findUnique({ where: { id } });
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      displayName: u.name,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    };
  }

  // Preferences
  public async getPreferences(userId: string): Promise<UserPreferences | null> {
    const p = await prisma.userPreferences.findUnique({ where: { userId } });
    if (!p) return null;
    return {
      userId: p.userId,
      themeId: p.theme,
      soundEnabled: p.soundEnabled,
      reducedMotion: p.reducedMotion,
      cameraSensitivity: p.gestureSensitivity,
    };
  }

  public async updatePreferences(
    userId: string,
    prefs: Partial<UserPreferences>
  ): Promise<UserPreferences> {
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        name: 'Spatial User',
        email: `${userId}@air.local`,
      },
    });

    const updated = await prisma.userPreferences.upsert({
      where: { userId },
      update: {
        ...(prefs.themeId !== undefined && { theme: prefs.themeId }),
        ...(prefs.soundEnabled !== undefined && { soundEnabled: prefs.soundEnabled }),
        ...(prefs.reducedMotion !== undefined && { reducedMotion: prefs.reducedMotion }),
        ...(prefs.cameraSensitivity !== undefined && { gestureSensitivity: prefs.cameraSensitivity }),
      },
      create: {
        userId,
        theme: prefs.themeId || 'blue',
        soundEnabled: prefs.soundEnabled !== undefined ? prefs.soundEnabled : true,
        reducedMotion: prefs.reducedMotion !== undefined ? prefs.reducedMotion : false,
        gestureSensitivity: prefs.cameraSensitivity !== undefined ? prefs.cameraSensitivity : 1.0,
      },
    });

    return {
      userId: updated.userId,
      themeId: updated.theme,
      soundEnabled: updated.soundEnabled,
      reducedMotion: updated.reducedMotion,
      cameraSensitivity: updated.gestureSensitivity,
    };
  }

  // Calculator History
  public async getCalculations(userId?: string): Promise<CalculationRecord[]> {
    const records = await prisma.calculatorHistory.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => ({
      id: r.id,
      userId: r.userId || undefined,
      expression: r.expression,
      result: r.result,
      mode: r.interactionMode as any,
      timestamp: r.createdAt.getTime(),
    }));
  }

  public async addCalculation(record: CalculationRecord): Promise<CalculationRecord> {
    if (record.userId) {
      await prisma.user.upsert({
        where: { id: record.userId },
        update: {},
        create: {
          id: record.userId,
          name: 'Spatial User',
          email: `${record.userId}@air.local`,
        },
      });
    }

    const created = await prisma.calculatorHistory.create({
      data: {
        id: record.id,
        userId: record.userId || null,
        expression: record.expression,
        result: record.result,
        interactionMode: record.mode,
        createdAt: new Date(record.timestamp),
      },
    });

    return {
      id: created.id,
      userId: created.userId || undefined,
      expression: created.expression,
      result: created.result,
      mode: created.interactionMode as any,
      timestamp: created.createdAt.getTime(),
    };
  }

  public async clearCalculations(userId?: string): Promise<void> {
    if (userId) {
      await prisma.calculatorHistory.deleteMany({ where: { userId } });
    } else {
      await prisma.calculatorHistory.deleteMany({});
    }
  }

  // Artworks
  public async getArtworks(userId?: string): Promise<SavedArtwork[]> {
    const records = await prisma.artwork.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    return records.map((a) => {
      let strokeCount: number | undefined = undefined;
      let background: string | undefined = undefined;
      let rawData = a.artworkData;
      let updatedAt: number | undefined = undefined;

      try {
        if (a.artworkData.startsWith('{') && a.artworkData.endsWith('}')) {
          const parsed = JSON.parse(a.artworkData);
          if (parsed.dataUrl || parsed.svgData) {
            rawData = parsed.dataUrl || parsed.svgData;
            strokeCount = parsed.strokeCount;
            background = parsed.background;
            updatedAt = parsed.updatedAt;
          }
        }
      } catch {
        // Not JSON
      }

      return {
        id: a.id,
        userId: a.userId || undefined,
        title: a.title,
        svgData: rawData,
        thumbnail: a.thumbnail || undefined,
        strokeCount,
        background,
        createdAt: a.createdAt.getTime(),
        updatedAt,
      };
    });
  }

  public async getArtworkById(id: string, userId?: string): Promise<SavedArtwork | null> {
    const a = await prisma.artwork.findUnique({
      where: { id },
    });
    if (!a) return null;
    if (userId && a.userId && a.userId !== userId) {
      return null; // Enforce user ownership isolation
    }

    let strokeCount: number | undefined = undefined;
    let background: string | undefined = undefined;
    let rawData = a.artworkData;
    let updatedAt: number | undefined = undefined;

    try {
      if (a.artworkData.startsWith('{') && a.artworkData.endsWith('}')) {
        const parsed = JSON.parse(a.artworkData);
        if (parsed.dataUrl || parsed.svgData) {
          rawData = parsed.dataUrl || parsed.svgData;
          strokeCount = parsed.strokeCount;
          background = parsed.background;
          updatedAt = parsed.updatedAt;
        }
      }
    } catch {
      // Not JSON
    }

    return {
      id: a.id,
      userId: a.userId || undefined,
      title: a.title,
      svgData: rawData,
      thumbnail: a.thumbnail || undefined,
      strokeCount,
      background,
      createdAt: a.createdAt.getTime(),
      updatedAt,
    };
  }

  public async saveArtwork(art: SavedArtwork): Promise<SavedArtwork> {
    if (art.userId) {
      await prisma.user.upsert({
        where: { id: art.userId },
        update: {},
        create: {
          id: art.userId,
          name: 'Spatial User',
          email: `${art.userId}@air.local`,
        },
      });
    }

    const payload = JSON.stringify({
      dataUrl: art.svgData,
      strokeCount: art.strokeCount,
      background: art.background,
      updatedAt: art.updatedAt || Date.now(),
    });

    const created = await prisma.artwork.create({
      data: {
        id: art.id,
        userId: art.userId || null,
        title: art.title,
        artworkData: payload,
        thumbnail: art.thumbnail || null,
        createdAt: new Date(art.createdAt),
      },
    });

    return {
      id: created.id,
      userId: created.userId || undefined,
      title: created.title,
      svgData: art.svgData,
      thumbnail: created.thumbnail || undefined,
      strokeCount: art.strokeCount,
      background: art.background,
      createdAt: created.createdAt.getTime(),
      updatedAt: art.updatedAt,
    };
  }

  public async updateArtwork(
    id: string,
    updates: Partial<SavedArtwork>,
    userId?: string
  ): Promise<SavedArtwork | null> {
    const existing = await prisma.artwork.findUnique({ where: { id } });
    if (!existing) return null;
    if (userId && existing.userId && existing.userId !== userId) {
      return null; // Enforce user ownership isolation
    }

    let existingMeta: any = {};
    try {
      if (existing.artworkData.startsWith('{') && existing.artworkData.endsWith('}')) {
        existingMeta = JSON.parse(existing.artworkData);
      }
    } catch {}

    const newSvgData = updates.svgData || existingMeta.dataUrl || existing.artworkData;
    const newStrokeCount = updates.strokeCount !== undefined ? updates.strokeCount : existingMeta.strokeCount;
    const newBackground = updates.background !== undefined ? updates.background : existingMeta.background;
    const newThumbnail = updates.thumbnail !== undefined ? updates.thumbnail : existing.thumbnail;
    const newTitle = updates.title !== undefined ? updates.title : existing.title;
    const updatedAt = Date.now();

    const payload = JSON.stringify({
      dataUrl: newSvgData,
      strokeCount: newStrokeCount,
      background: newBackground,
      updatedAt,
    });

    const updated = await prisma.artwork.update({
      where: { id },
      data: {
        title: newTitle,
        artworkData: payload,
        thumbnail: newThumbnail || null,
      },
    });

    return {
      id: updated.id,
      userId: updated.userId || undefined,
      title: updated.title,
      svgData: newSvgData,
      thumbnail: updated.thumbnail || undefined,
      strokeCount: newStrokeCount,
      background: newBackground,
      createdAt: updated.createdAt.getTime(),
      updatedAt,
    };
  }

  public async deleteArtwork(id: string, userId?: string): Promise<boolean> {
    const existing = await prisma.artwork.findUnique({ where: { id } });
    if (!existing) return false;
    if (userId && existing.userId && existing.userId !== userId) {
      return false; // Forbidden / ownership mismatch
    }

    await prisma.artwork.delete({ where: { id } });
    return true;
  }

  // Quizzes
  public async getQuizzes(filter?: { category?: string; difficulty?: string }): Promise<QuizRecord[]> {
    const records = await prisma.quiz.findMany({
      where: {
        ...(filter?.category && { category: filter.category }),
        ...(filter?.difficulty && { difficulty: filter.difficulty }),
      },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((q) => ({
      id: q.id,
      title: q.title,
      category: q.category,
      difficulty: q.difficulty as any,
      questions: JSON.parse(q.questions || '[]'),
      createdAt: q.createdAt.toISOString(),
    }));
  }

  public async getQuizById(id: string): Promise<QuizRecord | null> {
    const q = await prisma.quiz.findUnique({ where: { id } });
    if (!q) return null;
    return {
      id: q.id,
      title: q.title,
      category: q.category,
      difficulty: q.difficulty as any,
      questions: JSON.parse(q.questions || '[]'),
      createdAt: q.createdAt.toISOString(),
    };
  }

  public async createQuiz(quiz: {
    id?: string;
    title: string;
    category: string;
    difficulty: string;
    questions: any[];
  }): Promise<QuizRecord> {
    const created = await prisma.quiz.create({
      data: {
        id: quiz.id || `quiz-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title: quiz.title,
        category: quiz.category,
        difficulty: quiz.difficulty,
        questions: JSON.stringify(quiz.questions),
      },
    });
    return {
      id: created.id,
      title: created.title,
      category: created.category,
      difficulty: created.difficulty as any,
      questions: JSON.parse(created.questions),
      createdAt: created.createdAt.toISOString(),
    };
  }

  // Quiz Attempts
  public async getQuizAttempts(userId?: string, quizId?: string): Promise<QuizAttemptRecord[]> {
    const records = await prisma.quizAttempt.findMany({
      where: {
        ...(userId && { userId }),
        ...(quizId && { quizId }),
      },
      orderBy: { completedAt: 'desc' },
    });
    return records.map((q) => ({
      id: q.id,
      userId: q.userId || undefined,
      quizId: q.quizId || undefined,
      quizTitle: q.quizTitle,
      subjectTitle: q.subjectTitle,
      category: q.category,
      score: q.score,
      total: q.totalQuestions,
      percentage: q.percentage,
      timeSpentSeconds: q.timeSpent,
      weakTopics: JSON.parse(q.weakTopics || '[]'),
      date: q.completedAt.toISOString(),
    }));
  }

  public async addQuizAttempt(attempt: QuizAttemptRecord): Promise<QuizAttemptRecord> {
    if (attempt.userId) {
      await prisma.user.upsert({
        where: { id: attempt.userId },
        update: {},
        create: {
          id: attempt.userId,
          name: 'Spatial User',
          email: `${attempt.userId}@air.local`,
        },
      });
    }

    const created = await prisma.quizAttempt.create({
      data: {
        id: attempt.id,
        userId: attempt.userId || null,
        quizId: attempt.quizId || null,
        quizTitle: attempt.quizTitle,
        subjectTitle: attempt.subjectTitle,
        category: attempt.category,
        score: attempt.score,
        totalQuestions: attempt.total,
        percentage: attempt.percentage,
        timeSpent: attempt.timeSpentSeconds,
        weakTopics: JSON.stringify(attempt.weakTopics || []),
        completedAt: new Date(attempt.date),
      },
    });

    return {
      id: created.id,
      userId: created.userId || undefined,
      quizId: created.quizId || undefined,
      quizTitle: created.quizTitle,
      subjectTitle: created.subjectTitle,
      category: created.category,
      score: created.score,
      total: created.totalQuestions,
      percentage: created.percentage,
      timeSpentSeconds: created.timeSpent,
      weakTopics: JSON.parse(created.weakTopics),
      date: created.completedAt.toISOString(),
    };
  }

  // Learning Progress
  public async getLearningProgress(userId: string, category?: string): Promise<LearningProgressRecord[]> {
    const records = await prisma.learningProgress.findMany({
      where: {
        userId,
        ...(category && { category }),
      },
      orderBy: { updatedAt: 'desc' },
    });
    return records.map((r) => ({
      id: r.id,
      userId: r.userId,
      category: r.category,
      topic: r.topic,
      completionStatus: r.completionStatus as any,
      score: r.score || undefined,
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  public async upsertLearningProgress(record: {
    userId: string;
    category: string;
    topic: string;
    completionStatus: 'started' | 'in-progress' | 'completed';
    score?: number;
  }): Promise<LearningProgressRecord> {
    await prisma.user.upsert({
      where: { id: record.userId },
      update: {},
      create: {
        id: record.userId,
        name: 'Spatial User',
        email: `${record.userId}@air.local`,
      },
    });

    const saved = await prisma.learningProgress.upsert({
      where: {
        userId_category_topic: {
          userId: record.userId,
          category: record.category,
          topic: record.topic,
        },
      },
      update: {
        completionStatus: record.completionStatus,
        ...(record.score !== undefined && { score: record.score }),
      },
      create: {
        userId: record.userId,
        category: record.category,
        topic: record.topic,
        completionStatus: record.completionStatus,
        score: record.score || null,
      },
    });

    return {
      id: saved.id,
      userId: saved.userId,
      category: saved.category,
      topic: saved.topic,
      completionStatus: saved.completionStatus as any,
      score: saved.score || undefined,
      updatedAt: saved.updatedAt.toISOString(),
    };
  }

  // Consolidated Learning Dashboard
  public async getLearningDashboard(userId: string): Promise<LearningDashboardSummary> {
    const attempts = await this.getQuizAttempts(userId);
    const progress = await this.getLearningProgress(userId);

    const totalQuizzesAttempted = attempts.length;
    const averagePercentage =
      totalQuizzesAttempted > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / totalQuizzesAttempted)
        : 0;

    const completedTopicsCount = progress.filter((p) => p.completionStatus === 'completed').length;
    const inProgressTopicsCount = progress.filter((p) => p.completionStatus === 'in-progress').length;

    // Analyze weak and strong topics
    const weakMap: Record<string, number> = {};
    attempts.forEach((a) => {
      a.weakTopics.forEach((topic) => {
        weakMap[topic] = (weakMap[topic] || 0) + 1;
      });
    });

    const topicsToImprove = Object.entries(weakMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([t]) => t);

    const strongTopics = progress
      .filter((p) => (p.score || 0) >= 80 || p.completionStatus === 'completed')
      .slice(0, 4)
      .map((p) => p.topic);

    return {
      totalQuizzesAttempted,
      averagePercentage,
      completedTopicsCount,
      inProgressTopicsCount,
      recentAttempts: attempts.slice(0, 5),
      strongestTopics: strongTopics.length > 0 ? strongTopics : ['Basic Arithmetic', 'Geometry Fundamentals'],
      topicsToImprove: topicsToImprove.length > 0 ? topicsToImprove : ['Ratios & Proportions'],
    };
  }

  // Arcade Scores
  public async getArcadeScores(userId?: string, gameId?: string): Promise<ArcadeScoreRecord[]> {
    const records = await prisma.arcadeScore.findMany({
      where: {
        ...(userId ? { userId } : {}),
        ...(gameId ? { gameId } : {}),
      },
      orderBy: { completedAt: 'desc' },
    });
    return records.map((s) => ({
      id: s.id,
      userId: s.userId || undefined,
      gameId: s.gameId,
      score: s.score,
      stars: s.starsEarned,
      accuracy: s.accuracy,
      timestamp: s.completedAt.getTime(),
    }));
  }

  public async saveArcadeScore(score: ArcadeScoreRecord): Promise<ArcadeScoreRecord> {
    if (score.userId) {
      await prisma.user.upsert({
        where: { id: score.userId },
        update: {},
        create: {
          id: score.userId,
          name: 'Spatial User',
          email: `${score.userId}@air.local`,
        },
      });
    }

    const created = await prisma.arcadeScore.create({
      data: {
        id: score.id,
        userId: score.userId || null,
        gameId: score.gameId,
        score: score.score,
        starsEarned: score.stars,
        accuracy: score.accuracy,
        completedAt: new Date(score.timestamp),
      },
    });

    return {
      id: created.id,
      userId: created.userId || undefined,
      gameId: created.gameId,
      score: created.score,
      stars: created.starsEarned,
      accuracy: created.accuracy,
      timestamp: created.completedAt.getTime(),
    };
  }

  // Arcade Personal Bests per user
  public async getArcadePersonalBests(userId: string): Promise<Record<string, import('../types/index.js').ArcadePersonalBest>> {
    const scores = await prisma.arcadeScore.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
    });

    const result: Record<string, import('../types/index.js').ArcadePersonalBest> = {};

    for (const score of scores) {
      const gId = score.gameId;
      if (!result[gId]) {
        result[gId] = {
          gameId: gId,
          highScore: score.score,
          bestStars: score.starsEarned,
          bestAccuracy: score.accuracy,
          timesPlayed: 1,
          lastPlayed: score.completedAt.toISOString(),
        };
      } else {
        result[gId].timesPlayed += 1;
        if (score.score > result[gId].highScore) {
          result[gId].highScore = score.score;
        }
        if (score.starsEarned > result[gId].bestStars) {
          result[gId].bestStars = score.starsEarned;
        }
        if (score.accuracy > result[gId].bestAccuracy) {
          result[gId].bestAccuracy = score.accuracy;
        }
      }
    }

    return result;
  }

  // Arcade Global / Per-Game Leaderboard with strict privacy
  public async getArcadeLeaderboard(gameId?: string, limit: number = 20): Promise<import('../types/index.js').ArcadeLeaderboardEntry[]> {
    const scores = await prisma.arcadeScore.findMany({
      where: gameId ? { gameId } : undefined,
      orderBy: [
        { score: 'desc' },
        { accuracy: 'desc' },
      ],
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return scores.map((s, idx) => ({
      rank: idx + 1,
      userId: s.userId || 'guest',
      displayName: s.user?.name || 'Anonymous Pilot',
      score: s.score,
      stars: s.starsEarned,
      gameId: s.gameId,
      date: s.completedAt.toISOString(),
    }));
  }

  // System and User Achievements
  public async getAchievements(userId?: string): Promise<import('../types/index.js').AchievementRecord[]> {
    const allAchievements = await prisma.achievement.findMany();
    let earnedIds = new Set<string>();
    let earnedDateMap = new Map<string, string>();

    if (userId) {
      const userAchievements = await prisma.userAchievement.findMany({
        where: { userId },
      });
      userAchievements.forEach((ua) => {
        earnedIds.add(ua.achievementId);
        earnedDateMap.set(ua.achievementId, ua.earnedAt.toISOString());
      });
    }

    return allAchievements.map((ach) => ({
      id: ach.id,
      name: ach.name,
      description: ach.description,
      criteria: ach.criteria,
      isEarned: userId ? earnedIds.has(ach.id) : false,
      earnedAt: userId ? earnedDateMap.get(ach.id) : undefined,
    }));
  }

  // Achievement Evaluation Engine
  public async evaluateAndAwardAchievements(
    userId: string,
    latestScore: ArcadeScoreRecord
  ): Promise<import('../types/index.js').AchievementRecord[]> {
    const newlyAwarded: import('../types/index.js').AchievementRecord[] = [];

    // 1. Fetch user's existing unlocked achievement IDs
    const existingEarned = await prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    });
    const earnedSet = new Set(existingEarned.map((e) => e.achievementId));

    // Helper to award
    const award = async (achId: string) => {
      if (earnedSet.has(achId)) return;
      const ach = await prisma.achievement.findUnique({ where: { id: achId } });
      if (!ach) return;

      try {
        await prisma.userAchievement.create({
          data: {
            userId,
            achievementId: achId,
          },
        });
        earnedSet.add(achId);
        newlyAwarded.push({
          id: ach.id,
          name: ach.name,
          description: ach.description,
          criteria: ach.criteria,
          isEarned: true,
          earnedAt: new Date().toISOString(),
        });
      } catch {
        // Unique constraint protection against race conditions
      }
    };

    // Criterion 1: First arcade game played
    if (!earnedSet.has('first-blood')) {
      await award('first-blood');
    }

    // Criterion 2: 100% accuracy in Math Blaster or Pattern Detective (or any arcade game)
    if (!earnedSet.has('sharpshooter') && latestScore.accuracy >= 100) {
      await award('sharpshooter');
    }

    // Criterion 3: Space quest mastery (stars >= 2)
    if (!earnedSet.has('cosmic-explorer') && latestScore.gameId === 'space-quest' && latestScore.stars >= 2) {
      await award('cosmic-explorer');
    }

    // Criterion 4: High score 500 or more
    if (!earnedSet.has('speed-demon') && latestScore.score >= 500) {
      await award('speed-demon');
    }

    // Criterion 5: Tri-Star Champion (3 stars earned in game)
    if (!earnedSet.has('all-star') && latestScore.stars >= 3) {
      await award('all-star');
    }

    // Criterion 6: Played at least 4 distinct games
    if (!earnedSet.has('arcade-all-rounder')) {
      const distinctGames = await prisma.arcadeScore.groupBy({
        by: ['gameId'],
        where: { userId },
      });
      if (distinctGames.length >= 4) {
        await award('arcade-all-rounder');
      }
    }

    return newlyAwarded;
  }

  // Arcade Dashboard Summary
  public async getArcadeDashboard(userId: string): Promise<import('../types/index.js').ArcadeDashboardSummary> {
    const scores = await prisma.arcadeScore.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
    });

    const personalBests = await this.getArcadePersonalBests(userId);
    const achievements = await this.getAchievements(userId);

    const totalGamesPlayed = scores.length;
    const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
    const totalStarsEarned = scores.reduce((sum, s) => sum + s.starsEarned, 0);

    const unlockedAchievementsCount = achievements.filter((a) => a.isEarned).length;
    const totalAchievementsCount = achievements.length;

    const recentActivity = scores.slice(0, 5).map((s) => ({
      id: s.id,
      userId: s.userId || undefined,
      gameId: s.gameId,
      score: s.score,
      stars: s.starsEarned,
      accuracy: s.accuracy,
      timestamp: s.completedAt.getTime(),
    }));

    return {
      totalGamesPlayed,
      totalScore,
      totalStarsEarned,
      personalBests,
      unlockedAchievementsCount,
      totalAchievementsCount,
      recentActivity,
    };
  }

  /**
   * Identifies the active database provider configured for the Prisma client.
   * Derives provider type safely without exposing credentials or sensitive internals.
   */
  public getEngine(): string {
    // 1. Check Prisma Client internal config if available
    const engineConfig = (prisma as any)._engineConfig;
    if (engineConfig?.activeProvider && typeof engineConfig.activeProvider === 'string') {
      return `${engineConfig.activeProvider} (prisma)`;
    }

    // 2. Fall back to activeProvider property
    const activeProvider = (prisma as any)._activeProvider;
    if (activeProvider && typeof activeProvider === 'string') {
      return `${activeProvider} (prisma)`;
    }

    // 3. Fall back to environment variable protocol inspection
    const dbUrl = process.env.DATABASE_URL || '';
    if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
      return 'postgresql (prisma)';
    }
    if (dbUrl.startsWith('file:') || dbUrl.endsWith('.db') || dbUrl.endsWith('.sqlite')) {
      return 'sqlite (prisma)';
    }

    return 'unknown (prisma)';
  }

  public async ping(): Promise<boolean> {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}

export const db = new DatabaseService();
