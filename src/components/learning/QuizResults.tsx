import React from 'react';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Award,
  AlertTriangle,
} from 'lucide-react';
import { QuizAttemptResult } from '@/types/learningTypes';
import { Card, Button, Badge } from '@/components/ui';

interface QuizResultsProps {
  result: QuizAttemptResult;
  onRetry: () => void;
  onDone: () => void;
}

export const QuizResults: React.FC<QuizResultsProps> = ({
  result,
  onRetry,
  onDone,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const isPassing = result.percentage >= 60;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16">
      {/* 1. Score Summary Hero Card */}
      <Card variant="glass" className="p-8 text-center space-y-6 bg-surface">
        <div
          className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-inner ${
            isPassing
              ? 'bg-emerald-500/10 text-emerald-600'
              : 'bg-amber-500/10 text-amber-600'
          }`}
        >
          {isPassing ? (
            <Trophy className="w-10 h-10" />
          ) : (
            <Award className="w-10 h-10" />
          )}
        </div>

        <div className="space-y-2">
          <Badge variant={isPassing ? 'accent' : 'neutral'}>
            {isPassing ? 'Examination Standard Achieved' : 'Practice Target Unreached'}
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground font-display">
            {result.score} / {result.total} Correct
          </h1>
          <p className="text-sm text-foreground-muted">
            Accuracy Score: <span className="font-bold text-foreground">{result.percentage}%</span> • Time Elapsed: {formatTime(result.timeSpentSeconds)}
          </p>
        </div>

        {/* Weak Topics Warning Alert */}
        {result.weakTopics.length > 0 && (
          <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-left flex items-start gap-3.5 max-w-xl mx-auto">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-100">
                Recommended Focus Topics
              </div>
              <p className="text-xs text-foreground-muted">
                Questions missed in: {result.weakTopics.join(', ')}. Review the detailed explanations below.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            onClick={onRetry}
            iconLeading={<RotateCcw className="w-4 h-4" />}
            data-quiz-interactive="quiz-retry-action"
          >
            Retry Quiz
          </Button>
          <Button
            variant="primary"
            onClick={onDone}
            iconTrailing={<ArrowRight className="w-4 h-4" />}
          >
            Back to Dashboard
          </Button>
        </div>
      </Card>

      {/* 2. Detailed Question-by-Question Review */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-foreground font-display">
            Question-by-Question Breakdown
          </h2>
          <p className="text-xs text-foreground-muted">
            Detailed performance review with correct answers and explanations
          </p>
        </div>

        <div className="space-y-4">
          {result.detailedReview.map((rev, idx) => (
            <Card
              key={rev.questionId}
              className={`p-6 space-y-3.5 bg-surface border ${
                rev.isCorrect ? 'border-emerald-500/30' : 'border-red-500/30'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-foreground-muted">
                    Q{idx + 1}
                  </span>
                  {rev.topic && (
                    <Badge variant="neutral" className="text-[10px]">
                      {rev.topic}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {rev.isCorrect ? (
                    <span className="text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct
                    </span>
                  ) : (
                    <span className="text-red-500 flex items-center gap-1">
                      <XCircle className="w-4 h-4" />
                      Incorrect
                    </span>
                  )}
                </div>
              </div>

              <h3 className="text-sm sm:text-base font-bold text-foreground font-display">
                {rev.question}
              </h3>

              <div className="p-3.5 rounded-xl bg-surface-muted/60 text-xs text-foreground-muted space-y-1">
                <div className="font-bold text-foreground">
                  Correct Answer: Option {String.fromCharCode(65 + rev.correctOption)}
                  {rev.selectedOption !== -1 && !rev.isCorrect && (
                    <span className="text-red-500 font-normal ml-2">
                      (You selected: Option {String.fromCharCode(65 + rev.selectedOption)})
                    </span>
                  )}
                </div>
                <p className="leading-relaxed">{rev.explanation}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
