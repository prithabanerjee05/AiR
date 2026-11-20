import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
} from 'lucide-react';
import {
  InteractiveQuizQuestion,
  QuizAttemptResult,
  ExamCategoryType,
} from '@/types/learningTypes';
import { GestureQuizController } from './GestureQuizController';
import { LearningCameraPreview } from './LearningCameraPreview';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { Card, Button, Badge } from '@/components/ui';

interface QuizInterfaceProps {
  quizTitle: string;
  category: ExamCategoryType;
  subjectTitle: string;
  questions: InteractiveQuizQuestion[];
  isTimed?: boolean;
  timeLimitSeconds?: number;
  onQuizCompleted: (result: QuizAttemptResult) => void;
  onExit: () => void;
}

export const QuizInterface: React.FC<QuizInterfaceProps> = ({
  quizTitle,
  category,
  subjectTitle,
  questions,
  isTimed = false,
  timeLimitSeconds = 300,
  onQuizCompleted,
  onExit,
}) => {
  const { isCameraActive, startCamera, stopCamera } = useSharedHandTracking();

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(timeLimitSeconds);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [startTime] = useState<number>(Date.now());
  const [showHint, setShowHint] = useState<boolean>(false);

  const currentQ = questions[currentIdx] || questions[0];
  const totalQuestions = questions.length;
  const isLastQuestion = currentIdx === totalQuestions - 1;

  // Countdown timer if timed quiz
  useEffect(() => {
    if (!isTimed || isSubmitted) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimed, isSubmitted]);

  // Touch/Mouse/Gesture option selector
  const handleSelectOption = (optIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIdx]: optIdx,
    }));
  };

  const handleNext = () => {
    setShowHint(false);
    if (!isLastQuestion) {
      setCurrentIdx((p) => p + 1);
    }
  };

  const handlePrev = () => {
    setShowHint(false);
    if (currentIdx > 0) {
      setCurrentIdx((p) => p - 1);
    }
  };

  const handleSubmitQuiz = () => {
    setIsSubmitted(true);
    const timeSpent = Math.max(1, Math.round((Date.now() - startTime) / 1000));

    let correctCount = 0;
    const weakTopicsSet = new Set<string>();

    const detailedReview = questions.map((q, idx) => {
      const userChoice = selectedAnswers[idx] ?? -1;
      const isCorrect = userChoice === q.correctOptionIndex;
      if (isCorrect) {
        correctCount++;
      } else if (q.topic) {
        weakTopicsSet.add(q.topic);
      }
      return {
        questionId: q.id,
        question: q.question,
        selectedOption: userChoice,
        correctOption: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation,
        topic: q.topic,
      };
    });

    const result: QuizAttemptResult = {
      quizId: `quiz-${Date.now()}`,
      quizTitle,
      subjectId: subjectTitle,
      category,
      score: correctCount,
      total: totalQuestions,
      percentage: Math.round((correctCount / totalQuestions) * 100),
      timeSpentSeconds: timeSpent,
      date: new Date().toISOString(),
      weakTopics: Array.from(weakTopicsSet),
      detailedReview,
    };

    onQuizCompleted(result);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* 1. Spatial Zero-Touch Controller Layer */}
      <GestureQuizController
        activeQuestionId={currentQ.id}
        onPinchSelectOption={handleSelectOption}
        onPinchNextQuestion={!isLastQuestion ? handleNext : undefined}
        onPinchPrevQuestion={currentIdx > 0 ? handlePrev : undefined}
        onPinchSubmit={handleSubmitQuiz}
      />

      {/* 2. Top Header & Nav Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="w-9 h-9 rounded-xl border border-border/80 flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Exit Quiz"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent font-mono">
                {subjectTitle}
              </span>
              <Badge variant="accent">Touchless Quiz Active</Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight font-display">
              {quizTitle}
            </h1>
          </div>
        </div>

        {/* Camera Toggle & Timer */}
        <div className="flex items-center gap-3">
          {isTimed && (
            <div className="px-3 py-1.5 rounded-xl bg-surface-muted border border-border/80 flex items-center gap-2 text-xs font-mono font-bold text-foreground">
              <Clock className="w-3.5 h-3.5 text-accent" />
              <span>{formatTime(secondsRemaining)}</span>
            </div>
          )}

          <Button
            variant={isCameraActive ? 'primary' : 'outline'}
            size="sm"
            onClick={isCameraActive ? stopCamera : startCamera}
            iconLeading={isCameraActive ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          >
            {isCameraActive ? 'Camera Tracking' : 'Enable Gestures'}
          </Button>
        </div>
      </div>

      {/* 2.1 Live Camera Feed & Hand Landmark Skeleton Preview (When Camera Active) */}
      {isCameraActive && (
        <div className="max-w-md mx-auto">
          <LearningCameraPreview />
        </div>
      )}

      {/* 3. Progress Bar & Meta Callout */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-foreground-muted">
          <span>
            Question {currentIdx + 1} of {totalQuestions}
          </span>
          <span>
            {Object.keys(selectedAnswers).length} answered
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-300 rounded-full"
            style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* 4. Question Card */}
      <Card variant="glass" className="p-6 sm:p-8 space-y-6 bg-surface">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-accent-subtle text-accent text-xs font-bold font-mono">
              Q{currentIdx + 1}
            </span>
            {currentQ.isPreviousYearQuestion && (
              <Badge variant="accent" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                PYQ: {currentQ.pyqSource || 'Verified Exam'}
              </Badge>
            )}
            {currentQ.topic && (
              <span className="text-xs text-foreground-muted font-medium">
                {currentQ.topic}
              </span>
            )}
          </div>

          {currentQ.hint && (
            <button
              onClick={() => setShowHint((p) => !p)}
              className="text-xs text-foreground-muted hover:text-accent flex items-center gap-1 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showHint ? 'Hide Hint' : 'Hint'}
            </button>
          )}
        </div>

        {/* Question Text */}
        <h2 className="text-base sm:text-lg font-bold text-foreground leading-relaxed font-display">
          {currentQ.question}
        </h2>

        {/* Optional Hint Banner */}
        <AnimatePresence>
          {showHint && currentQ.hint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200"
            >
              <span className="font-bold">Exam Clue: </span>
              {currentQ.hint}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Four Standard Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
          {currentQ.options.map((optText, optIdx) => {
            const letter = String.fromCharCode(65 + optIdx);
            const isSelected = selectedAnswers[currentIdx] === optIdx;

            return (
              <button
                key={optIdx}
                data-quiz-interactive={`option-${optIdx}`}
                onClick={() => handleSelectOption(optIdx)}
                className={`p-4 rounded-xl border text-left transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-accent bg-accent-subtle/40 text-foreground ring-2 ring-accent shadow-sm'
                    : 'border-border/80 hover:border-accent hover:bg-surface-muted text-foreground'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-accent text-white'
                        : 'bg-surface-muted border border-border/80 text-foreground'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-xs sm:text-sm font-medium">{optText}</span>
                </div>

                {isSelected && (
                  <Check className="w-4 h-4 text-accent shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* 5. Bottom Navigation & Action Bar */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={currentIdx === 0}
          iconLeading={<ChevronLeft className="w-4 h-4" />}
          data-quiz-interactive="quiz-prev-action"
        >
          Previous
        </Button>

        {isLastQuestion ? (
          <Button
            variant="primary"
            onClick={handleSubmitQuiz}
            iconTrailing={<CheckCircle2 className="w-4 h-4" />}
            data-quiz-interactive="quiz-submit-action"
          >
            Submit Quiz
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={handleNext}
            iconTrailing={<ChevronRight className="w-4 h-4" />}
            data-quiz-interactive="quiz-next-action"
          >
            Next Question
          </Button>
        )}
      </div>
    </div>
  );
};
