export type TutorialCategoryId =
  | 'getting-started'
  | 'finger-count'
  | 'voice-mode'
  | 'combined-mode'
  | 'air-write'
  | 'gesture-drawing'
  | 'interactive-learning';

export interface LessonStep {
  id: string;
  title: string;
  description: string;
  gestiTip?: string;
  demonstrationType:
    | 'camera-setup'
    | 'lighting-setup'
    | 'hand-roles'
    | 'operator-mapping'
    | 'hold-commit'
    | 'voice-waves'
    | 'voice-phrases'
    | 'combined-flow'
    | 'airwrite-canvas'
    | 'airwrite-symbols'
    | 'drawing-canvas'
    | 'learning-spatial';
  visualData?: Record<string, any>;
}

export interface TutorialLesson {
  id: string;
  categoryId: TutorialCategoryId;
  title: string;
  shortDescription: string;
  estimatedMinutes: number;
  steps: LessonStep[];
}

export interface TutorialCategory {
  id: TutorialCategoryId;
  title: string;
  shortDescription: string;
  iconName: string;
  badge?: string;
  lessons: TutorialLesson[];
}

export interface UserTutorialProgress {
  completedLessonIds: string[];
  activeLessonId?: string;
  lastVisitedCategory?: TutorialCategoryId;
  activeStepIndex?: number;
}

export type PracticeDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface PracticeExercise {
  id: string;
  mode: 'finger' | 'voice' | 'airwrite' | 'combined';
  difficulty: PracticeDifficulty;
  prompt: string;
  targetExpression: string;
  expectedResult: string;
  hint: string;
}
