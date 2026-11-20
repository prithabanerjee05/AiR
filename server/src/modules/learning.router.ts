import { Router, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import {
  ApiResponse,
  QuizRecord,
  QuizAttemptRecord,
  LearningProgressRecord,
  LearningDashboardSummary,
  ArcadeScoreRecord,
} from '../types/index.js';
import { optionalAuth, AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const learningRouter = Router();

// ============================================================================
// 1. QUIZ MANAGEMENT APIs
// ============================================================================

// GET /api/learning/quizzes
// Filterable by ?category=cat|ssc|academic and ?difficulty=beginner|intermediate|advanced
learningRouter.get('/quizzes', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const category = req.query.category as string | undefined;
    const difficulty = req.query.difficulty as string | undefined;

    const quizzes = await db.getQuizzes({ category, difficulty });

    // Sanitize questions to prevent answer leakage prior to submission
    const sanitized = quizzes.map((q) => ({
      ...q,
      questions: q.questions.map((item) => {
        const { correctOptionIndex, ...safeItem } = item;
        return safeItem;
      }),
    }));

    res.status(200).json({
      success: true,
      data: sanitized,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

learningRouter.get('/quizzes/attempts', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const attempts = await db.getQuizAttempts(targetUserId);

    res.status(200).json({
      success: true,
      data: attempts,
      timestamp: new Date().toISOString(),
    } as ApiResponse<QuizAttemptRecord[]>);
  } catch (err) {
    next(err);
  }
});

// POST /api/learning/quizzes/attempts (Direct submission for client-evaluated mock quizzes)
learningRouter.post('/quizzes/attempts', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { quizId, quizTitle, subjectTitle, category, score, totalQuestions, total, percentage, timeSpentSeconds, weakTopics } = req.body;

    if (!quizTitle || score === undefined || (totalQuestions === undefined && total === undefined)) {
      res.status(400).json({
        success: false,
        error: 'Missing required quiz attempt attributes',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const effectiveTotal = totalQuestions !== undefined ? totalQuestions : total;
    const effectiveUserId = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    const attempt: QuizAttemptRecord = {
      id: `quiz-attempt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: effectiveUserId,
      quizId: quizId || undefined,
      quizTitle,
      subjectTitle: subjectTitle || 'General Aptitude',
      category: category || 'Academic',
      score,
      total: effectiveTotal,
      percentage: percentage !== undefined ? percentage : Math.round((score / effectiveTotal) * 100),
      timeSpentSeconds: timeSpentSeconds || 0,
      weakTopics: Array.isArray(weakTopics) ? weakTopics : [],
      date: new Date().toISOString(),
    };

    const saved = await db.addQuizAttempt(attempt);

    res.status(201).json({
      success: true,
      data: saved,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/quizzes/:id
learningRouter.get('/quizzes/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const quizId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const quiz = await db.getQuizById(quizId);

    if (!quiz) {
      res.status(404).json({
        success: false,
        error: `Quiz not found: ${quizId}`,
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    // Mask correctOptionIndex to prevent cheating
    const sanitized = {
      ...quiz,
      questions: quiz.questions.map((item) => {
        const { correctOptionIndex, ...safeItem } = item;
        return safeItem;
      }),
    };

    res.status(200).json({
      success: true,
      data: sanitized,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// POST /api/learning/quizzes (Admin/Seed creation)
learningRouter.post('/quizzes', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { title, category, difficulty, questions } = req.body;

    if (!title || !category || !difficulty || !Array.isArray(questions)) {
      res.status(400).json({
        success: false,
        error: 'Missing required quiz fields: title, category, difficulty, questions (array)',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const created = await db.createQuiz({ title, category, difficulty, questions });
    res.status(201).json({
      success: true,
      data: created,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/quizzes/attempts (All attempts for user)
learningRouter.get('/quizzes/attempts', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const attempts = await db.getQuizAttempts(targetUserId);

    res.status(200).json({
      success: true,
      data: attempts,
      timestamp: new Date().toISOString(),
    } as ApiResponse<QuizAttemptRecord[]>);
  } catch (err) {
    next(err);
  }
});

// POST /api/learning/quizzes/attempts (Direct submission for client-evaluated mock quizzes)
learningRouter.post('/quizzes/attempts', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { quizId, quizTitle, subjectTitle, category, score, totalQuestions, total, percentage, timeSpentSeconds, weakTopics } = req.body;

    if (!quizTitle || score === undefined || (totalQuestions === undefined && total === undefined)) {
      res.status(400).json({
        success: false,
        error: 'Missing required quiz attempt attributes',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const effectiveTotal = totalQuestions !== undefined ? totalQuestions : total;
    const effectiveUserId = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    const attempt: QuizAttemptRecord = {
      id: `quiz-attempt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: effectiveUserId,
      quizId: quizId || undefined,
      quizTitle,
      subjectTitle: subjectTitle || 'General Aptitude',
      category: category || 'Academic',
      score,
      total: effectiveTotal,
      percentage: percentage !== undefined ? percentage : Math.round((score / effectiveTotal) * 100),
      timeSpentSeconds: timeSpentSeconds || 0,
      weakTopics: Array.isArray(weakTopics) ? weakTopics : [],
      date: new Date().toISOString(),
    };

    const saved = await db.addQuizAttempt(attempt);

    res.status(201).json({
      success: true,
      data: saved,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/quizzes/:id/attempts
learningRouter.get('/quizzes/:id/attempts', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const quizId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);
    const attempts = await db.getQuizAttempts(targetUserId, quizId);

    res.status(200).json({
      success: true,
      data: attempts,
      timestamp: new Date().toISOString(),
    } as ApiResponse<QuizAttemptRecord[]>);
  } catch (err) {
    next(err);
  }
});

// POST /api/learning/quizzes/:id/attempts
// Server-side answer validation & scoring to prevent client tampering
learningRouter.post('/quizzes/:id/attempts', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const quizId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { userAnswers, timeSpentSeconds } = req.body; // userAnswers: Record<string, number> or number[]
    const targetUser = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    const quiz = await db.getQuizById(quizId);
    if (!quiz) {
      res.status(404).json({
        success: false,
        error: `Cannot submit attempt: Quiz not found (${quizId})`,
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    // Evaluate answers strictly on the server
    let correctCount = 0;
    const weakTopicsSet = new Set<string>();

    const detailedReview = quiz.questions.map((q, idx) => {
      // support both keyed by ID or array index
      const selectedOption =
        typeof userAnswers === 'object' && userAnswers !== null
          ? (userAnswers[q.id] !== undefined ? userAnswers[q.id] : userAnswers[idx])
          : -1;

      const isCorrect = selectedOption === q.correctOptionIndex;
      if (isCorrect) {
        correctCount++;
      } else if (q.topic) {
        weakTopicsSet.add(q.topic);
      }

      return {
        questionId: q.id,
        question: q.question,
        selectedOption: selectedOption ?? -1,
        correctOption: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation,
        topic: q.topic,
      };
    });

    const totalQuestions = quiz.questions.length;
    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const weakTopics = Array.from(weakTopicsSet);

    const attemptRecord: QuizAttemptRecord = {
      id: `quiz-attempt-${Date.now()}`,
      userId: targetUser,
      quizId: quiz.id,
      quizTitle: quiz.title,
      subjectTitle: quiz.category.toUpperCase(),
      category: quiz.category,
      score: correctCount,
      total: totalQuestions,
      percentage,
      timeSpentSeconds: timeSpentSeconds || 60,
      weakTopics,
      date: new Date().toISOString(),
    };

    const saved = await db.addQuizAttempt(attemptRecord);

    // Also automatically update learning progress record for this topic
    await db.upsertLearningProgress({
      userId: targetUser,
      category: quiz.category,
      topic: quiz.title,
      completionStatus: percentage >= 70 ? 'completed' : 'in-progress',
      score: percentage,
    });

    res.status(201).json({
      success: true,
      message: 'Quiz attempt evaluated and persisted.',
      data: {
        attempt: saved,
        detailedReview,
      },
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// Legacy direct submission fallback for client-graded quizzes
learningRouter.post('/quizzes', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { quizTitle, subjectTitle, category, score, total, percentage, timeSpentSeconds, weakTopics } = req.body;

    if (!quizTitle || score === undefined || total === undefined) {
      res.status(400).json({
        success: false,
        error: 'Missing required quiz attempt attributes',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const effectiveUserId = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    const attempt: QuizAttemptRecord = {
      id: `quiz-attempt-${Date.now()}`,
      userId: effectiveUserId,
      quizTitle,
      subjectTitle: subjectTitle || 'General Knowledge',
      category: category || 'Academic',
      score,
      total,
      percentage: percentage !== undefined ? percentage : Math.round((score / total) * 100),
      timeSpentSeconds: timeSpentSeconds || 0,
      weakTopics: weakTopics || [],
      date: new Date().toISOString(),
    };

    const saved = await db.addQuizAttempt(attempt);

    res.status(201).json({
      success: true,
      data: saved,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 2. LEARNING PROGRESS APIs
// ============================================================================

// GET /api/learning/progress
learningRouter.get('/progress', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const category = req.query.category as string | undefined;

    const progress = await db.getLearningProgress(targetUserId, category);
    res.status(200).json({
      success: true,
      data: progress,
      timestamp: new Date().toISOString(),
    } as ApiResponse<LearningProgressRecord[]>);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/progress/:category
learningRouter.get('/progress/:category', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const category = Array.isArray(req.params.category) ? req.params.category[0] : req.params.category;
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');

    const progress = await db.getLearningProgress(targetUserId, category);
    res.status(200).json({
      success: true,
      data: progress,
      timestamp: new Date().toISOString(),
    } as ApiResponse<LearningProgressRecord[]>);
  } catch (err) {
    next(err);
  }
});

// POST /api/learning/progress
learningRouter.post('/progress', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { category, topic, completionStatus, score } = req.body;
    const targetUserId = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    if (!category || !topic || !completionStatus) {
      res.status(400).json({
        success: false,
        error: 'Missing required progress fields: category, topic, completionStatus',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const saved = await db.upsertLearningProgress({
      userId: targetUserId,
      category,
      topic,
      completionStatus,
      score,
    });

    res.status(200).json({
      success: true,
      data: saved,
      timestamp: new Date().toISOString(),
    } as ApiResponse<LearningProgressRecord>);
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 3. LEARNING DASHBOARD CONSOLIDATED SUMMARY
// ============================================================================

// GET /api/learning/dashboard
learningRouter.get('/dashboard', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const summary = await db.getLearningDashboard(targetUserId);

    res.status(200).json({
      success: true,
      data: summary,
      timestamp: new Date().toISOString(),
    } as ApiResponse<LearningDashboardSummary>);
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 4. LEARNING ARCADE SCORES & REWARDS APIs
// ============================================================================

const VALID_ARCADE_GAMES = [
  'math-blaster',
  'space-quest',
  'word-builder',
  'smart-sort',
  'pattern-detective',
  'memory-match',
  'science-lab',
  'knowledge-treasure-hunt',
];

// GET /api/learning/arcade/scores
// Query params: userId (optional), gameId (optional)
learningRouter.get('/arcade/scores', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);
    const gameId = req.query.gameId as string | undefined;

    const scores = await db.getArcadeScores(targetUserId, gameId);

    res.status(200).json({
      success: true,
      data: scores,
      timestamp: new Date().toISOString(),
    } as ApiResponse<ArcadeScoreRecord[]>);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/arcade/scores/:gameId
learningRouter.get('/arcade/scores/:gameId', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const gameId = Array.isArray(req.params.gameId) ? req.params.gameId[0] : req.params.gameId;
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);

    if (!VALID_ARCADE_GAMES.includes(gameId)) {
      res.status(400).json({
        success: false,
        error: `Unknown arcade game: ${gameId}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const scores = await db.getArcadeScores(targetUserId, gameId);

    res.status(200).json({
      success: true,
      data: scores,
      timestamp: new Date().toISOString(),
    } as ApiResponse<ArcadeScoreRecord[]>);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/arcade/personal-bests
learningRouter.get('/arcade/personal-bests', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const bests = await db.getArcadePersonalBests(targetUserId);

    res.status(200).json({
      success: true,
      data: bests,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/arcade/leaderboard
// Query params: gameId (optional), limit (optional)
learningRouter.get('/arcade/leaderboard', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const gameId = req.query.gameId as string | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

    const leaderboard = await db.getArcadeLeaderboard(gameId, limit);

    res.status(200).json({
      success: true,
      data: leaderboard,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/arcade/dashboard
learningRouter.get('/arcade/dashboard', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const summary = await db.getArcadeDashboard(targetUserId);

    res.status(200).json({
      success: true,
      data: summary,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// POST /api/learning/arcade/scores
// Validates game stats, saves record, and evaluates unlocked achievements
learningRouter.post('/arcade/scores', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { gameId, score, stars, accuracy } = req.body;

    if (!gameId || score === undefined) {
      res.status(400).json({
        success: false,
        error: 'Missing required game score attributes: gameId and score are mandatory',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (!VALID_ARCADE_GAMES.includes(gameId)) {
      res.status(400).json({
        success: false,
        error: `Invalid arcade gameId: ${gameId}. Expected one of: ${VALID_ARCADE_GAMES.join(', ')}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const numericScore = Math.max(0, parseInt(score, 10) || 0);
    const numericStars = Math.min(3, Math.max(1, parseInt(stars, 10) || 1));
    const numericAccuracy = Math.min(100, Math.max(0, parseFloat(accuracy) || 100));

    const effectiveUserId = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    const record: ArcadeScoreRecord = {
      id: `arcade-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: effectiveUserId,
      gameId,
      score: numericScore,
      stars: numericStars,
      accuracy: numericAccuracy,
      timestamp: Date.now(),
    };

    const saved = await db.saveArcadeScore(record);

    // Evaluate achievements
    const newlyAwarded = await db.evaluateAndAwardAchievements(effectiveUserId, saved);

    res.status(201).json({
      success: true,
      data: {
        score: saved,
        newlyAwardedAchievements: newlyAwarded,
      },
      message: newlyAwarded.length > 0 ? `Score saved! Unlocked ${newlyAwarded.length} new achievement(s)!` : 'Score recorded successfully',
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 5. SYSTEM & USER ACHIEVEMENTS APIs
// ============================================================================

// GET /api/learning/achievements
// Returns all achievements, with isEarned and earnedAt populated if authenticated or userId provided
learningRouter.get('/achievements', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);
    const achievements = await db.getAchievements(targetUserId);

    res.status(200).json({
      success: true,
      data: achievements,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/achievements/mine
// Returns only the current user's unlocked achievements
learningRouter.get('/achievements/mine', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const achievements = await db.getAchievements(targetUserId);
    const earned = achievements.filter((a) => a.isEarned);

    res.status(200).json({
      success: true,
      data: earned,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// GET /api/learning/achievements/:id
learningRouter.get('/achievements/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const achievementId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || undefined);

    const achievements = await db.getAchievements(targetUserId);
    const found = achievements.find((a) => a.id === achievementId);

    if (!found) {
      res.status(404).json({
        success: false,
        error: `Achievement not found: ${achievementId}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: found,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});
