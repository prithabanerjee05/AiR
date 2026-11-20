export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  userId: string;
  themeId: string;
  soundEnabled: boolean;
  reducedMotion: boolean;
  cameraSensitivity: number;
}

export interface CalculationRecord {
  id: string;
  userId?: string;
  expression: string;
  result: string;
  mode: 'finger' | 'voice' | 'airwrite' | 'combined';
  timestamp: number;
}

export interface SavedArtwork {
  id: string;
  userId?: string;
  title: string;
  svgData: string;
  thumbnail?: string;
  strokeCount?: number;
  background?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface QuizQuestionItem {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  hint?: string;
  topic?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
}

export interface QuizRecord {
  id: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questions: QuizQuestionItem[];
  createdAt: string;
}

export interface QuizAttemptRecord {
  id: string;
  userId?: string;
  quizId?: string;
  quizTitle: string;
  subjectTitle: string;
  category: string;
  score: number;
  total: number;
  percentage: number;
  timeSpentSeconds: number;
  weakTopics: string[];
  date: string;
}

export interface LearningProgressRecord {
  id: string;
  userId: string;
  category: string;
  topic: string;
  completionStatus: 'started' | 'in-progress' | 'completed';
  score?: number;
  updatedAt: string;
}

export interface LearningDashboardSummary {
  totalQuizzesAttempted: number;
  averagePercentage: number;
  completedTopicsCount: number;
  inProgressTopicsCount: number;
  recentAttempts: QuizAttemptRecord[];
  strongestTopics: string[];
  topicsToImprove: string[];
}

export interface ArcadeScoreRecord {
  id: string;
  userId?: string;
  gameId: string;
  score: number;
  stars: number;
  accuracy: number;
  timestamp: number;
}

export interface ArcadePersonalBest {
  gameId: string;
  highScore: number;
  bestStars: number;
  bestAccuracy: number;
  timesPlayed: number;
  lastPlayed: string;
}

export interface ArcadeLeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  score: number;
  stars: number;
  gameId: string;
  date: string;
}

export interface AchievementRecord {
  id: string;
  name: string;
  description: string;
  criteria: string;
  isEarned?: boolean;
  earnedAt?: string;
}

export interface ArcadeDashboardSummary {
  totalGamesPlayed: number;
  totalScore: number;
  totalStarsEarned: number;
  personalBests: Record<string, ArcadePersonalBest>;
  unlockedAchievementsCount: number;
  totalAchievementsCount: number;
  recentActivity: ArcadeScoreRecord[];
}
