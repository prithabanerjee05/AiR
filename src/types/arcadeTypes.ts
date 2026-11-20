export type ArcadeGameId =
  | 'math-blaster'
  | 'space-quest'
  | 'word-builder'
  | 'smart-sort'
  | 'pattern-detective'
  | 'memory-match'
  | 'science-lab'
  | 'knowledge-treasure-hunt';

export type GameDifficulty = 'easy' | 'medium' | 'hard';

export type GameDimension = '2D' | '3D';

export interface ArcadeGameMeta {
  id: ArcadeGameId;
  title: string;
  tagline: string;
  description: string;
  dimension: GameDimension;
  subject: string;
  accentColor: string; // Tailwind color token
  gradient: string;
  iconName: string;
  estimatedMinutes: number;
  skillsTaught: string[];
  controlsTip: string;
}

export interface ArcadeGameRecord {
  highScore: number;
  starsUnlocked: number; // 0..3
  timesPlayed: number;
  lastPlayed: string;
  accuracyPercentage: number;
  completedLevels: number;
}

export interface ArcadeAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  category: 'score' | 'speed' | 'accuracy' | 'mastery';
}

export interface ArcadeUserProgress {
  totalPoints: number;
  totalStars: number;
  recentGames: ArcadeGameId[];
  records: Record<ArcadeGameId, ArcadeGameRecord>;
  achievements: Record<string, boolean>;
}

export interface GameEndStats {
  score: number;
  accuracy: number;
  durationSeconds: number;
  stars: 0 | 1 | 2 | 3;
  levelReached: number;
  details?: Record<string, any>;
}
