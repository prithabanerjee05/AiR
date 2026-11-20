import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, Award, ArrowRight } from 'lucide-react';
import { InteractiveQuizQuestion } from '@/types/learningTypes';
import { InteractiveQuestion } from './InteractiveQuestion';
import { Button, Card, Badge } from '@/components/ui';

interface QuizComponentProps {
  title: string;
  questions: InteractiveQuizQuestion[];
  badgeReward?: string;
  onQuizComplete: (score: number, total: number) => void;
  voicePayload?: string;
}

export const QuizComponent: React.FC<QuizComponentProps> = ({
  title,
  questions,
  badgeReward = 'Concept Mastery Badge',
  onQuizComplete,
  voicePayload,
}) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const currentQ = questions[currentQuestionIdx];
  const isLastQuestion = currentQuestionIdx === questions.length - 1;

  const handleAnswerSelected = (_selectedIdx: number, isCorrect: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestionIdx]: isCorrect,
    }));
  };

  const handleNext = () => {
    if (isLastQuestion) {
      const correctCount = Object.values(answers).filter(Boolean).length;
      setIsFinished(true);
      onQuizComplete(correctCount, questions.length);
    } else {
      setCurrentQuestionIdx((p) => p + 1);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentQuestionIdx(0);
    setIsFinished(false);
  };

  const correctTotal = Object.values(answers).filter(Boolean).length;
  const percentage = Math.round((correctTotal / questions.length) * 100);

  if (isFinished) {
    return (
      <Card variant="glass" className="p-8 text-center space-y-6 max-w-lg mx-auto bg-surface">
        <div className="w-16 h-16 rounded-2xl bg-accent-subtle text-accent flex items-center justify-center mx-auto shadow-inner">
          <Trophy className="w-8 h-8" />
        </div>

        <div className="space-y-1.5">
          <Badge variant="accent">Module Knowledge Verified</Badge>
          <h2 className="text-2xl font-extrabold text-foreground font-display">
            Quiz Completed!
          </h2>
          <p className="text-sm text-foreground-muted">
            You scored {correctTotal} out of {questions.length} ({percentage}%)
          </p>
        </div>

        {percentage >= 70 && (
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-center gap-3 text-left">
            <Award className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <div className="text-xs font-bold text-emerald-900 dark:text-emerald-100">
                Unlocked: {badgeReward}
              </div>
              <div className="text-[11px] text-foreground-muted">
                Your mastery score is persisted to your learning portfolio.
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            onClick={handleRetry}
            iconLeading={<RotateCcw className="w-4 h-4" />}
          >
            Retry Quiz
          </Button>
          <Button
            variant="primary"
            onClick={() => onQuizComplete(correctTotal, questions.length)}
            iconLeading={<CheckCircle2 className="w-4 h-4" />}
          >
            Done
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* Quiz Progress header */}
      <div className="flex items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-accent font-mono">
            Final Concept Quiz
          </span>
          <h3 className="text-base font-bold text-foreground font-display">{title}</h3>
        </div>
        <span className="text-xs text-foreground-muted font-bold">
          Question {currentQuestionIdx + 1} of {questions.length}
        </span>
      </div>

      {/* Render Current Question */}
      <InteractiveQuestion
        key={currentQ.id}
        question={currentQ}
        onAnswerSelected={handleAnswerSelected}
        voiceMatchPayload={voicePayload}
      />

      {/* Continue / Next Button */}
      <div className="flex justify-end pt-2">
        <Button
          variant="primary"
          onClick={handleNext}
          disabled={answers[currentQuestionIdx] === undefined}
          iconTrailing={<ArrowRight className="w-4 h-4" />}
          data-spatial-interactive="quiz-next-btn"
        >
          {isLastQuestion ? 'Complete Quiz & View Score' : 'Next Question'}
        </Button>
      </div>
    </div>
  );
};
