export type ExamCategoryType = 'academic' | 'cat-mba' | 'govt-exams';

export type SubjectId =
  | 'mathematics'
  | 'science'
  | 'computer-science'
  | 'general-knowledge'
  | 'logical-reasoning'
  | 'english-language'
  // CAT & MBA
  | 'cat-qa'
  | 'cat-lrdi'
  | 'cat-varc'
  | 'mba-other'
  // Government Examinations
  | 'govt-ssc'
  | 'govt-banking'
  | 'govt-railways'
  | 'govt-upsc'
  | 'govt-defence'
  | 'govt-state-teaching'
  // Common Government Subjects
  | 'common-quant'
  | 'common-reasoning'
  | 'common-gk'
  | 'common-history'
  | 'common-polity'
  | 'common-economy'
  | 'common-science'
  | 'common-english';

export type PracticeDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ExamInfo {
  id: string;
  category: ExamCategoryType;
  title: string;
  tagline: string;
  badge: string;
  iconName: string;
  description: string;
  targetAspirants: string;
  subjectsCount: number;
  lessonsCount: number;
  testPattern: {
    durationMinutes: number;
    totalMarks: number;
    sections: string[];
  };
}

export interface InteractiveQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  hint?: string;
  difficulty?: PracticeDifficulty;
  subjectId?: SubjectId;
  examCategoryId?: ExamCategoryType;
  topic?: string;
  isPreviousYearQuestion?: boolean;
  pyqSource?: string; // e.g. "CAT 2022 Slot 1", "SSC CGL 2023 Tier-1", "Original Practice"
  voiceKeywords?: string[];
}

export interface LessonStep {
  id: string;
  title: string;
  subtitle?: string;
  explanation: string;
  diagramType?: 'formula' | 'geometry' | 'diagram' | 'code' | 'interactive-scale';
  diagramData?: any;
  bulletPoints?: string[];
  interactiveDemo?: {
    type: 'slider' | 'toggle' | 'step-through' | 'shape-transform';
    initialValue?: any;
    options?: string[];
  };
  checkQuestion?: InteractiveQuizQuestion;
  gestiTip?: string;
}

export interface LearningLesson {
  id: string;
  subjectId: SubjectId;
  examCategoryId?: ExamCategoryType;
  topicId?: string;
  topicName?: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  iconName: string;
  steps: LessonStep[];
  finalQuiz: InteractiveQuizQuestion[];
  badgeReward: string;
  isBookmarked?: boolean;
}

export interface LearningSubject {
  id: SubjectId;
  categoryType: ExamCategoryType;
  title: string;
  description: string;
  iconName: string;
  colorName: string;
  gradient: string;
  examGroups?: string[]; // e.g. ["SSC CGL", "SSC CHSL", "IBPS PO"]
  topics: {
    id: string;
    name: string;
    lessonsCount: number;
  }[];
  lessons: LearningLesson[];
}

export interface PracticeExercise {
  id: string;
  subjectId: SubjectId;
  difficulty: PracticeDifficulty;
  title: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
  subjectTitle: string;
  examBadge?: string;
  isPYQ?: boolean;
}

export interface QuizAttemptResult {
  quizId: string;
  quizTitle: string;
  subjectId: string;
  category: ExamCategoryType;
  score: number;
  total: number;
  percentage: number;
  timeSpentSeconds: number;
  date: string;
  weakTopics: string[];
  detailedReview: {
    questionId: string;
    question: string;
    selectedOption: number;
    correctOption: number;
    isCorrect: boolean;
    explanation: string;
    topic?: string;
  }[];
}

export interface UserLearningProgress {
  completedLessonIds: string[];
  bookmarkedLessonIds: string[];
  inProgressLessonId: string | null;
  currentStepIndex: number;
  recentlyAccessedLessonIds: string[];
  quizScores: Record<string, { score: number; total: number; percentage: number; date: string }>;
  quizHistory: QuizAttemptResult[];
  subjectProgress: Record<string, number>; // percentage 0-100
  practiceStats: {
    totalAttempted: number;
    totalCorrect: number;
    byDifficulty: Record<PracticeDifficulty, { attempted: number; correct: number }>;
  };
}
