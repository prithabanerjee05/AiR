import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, HelpCircle, Sparkles } from 'lucide-react';
import { InteractiveQuizQuestion } from '@/types/learningTypes';
import { Card, Badge } from '@/components/ui';

interface InteractiveQuestionProps {
  question: InteractiveQuizQuestion;
  onAnswerSelected?: (selectedIndex: number, isCorrect: boolean) => void;
  voiceMatchPayload?: string;
  className?: string;
}

export const InteractiveQuestion: React.FC<InteractiveQuestionProps> = ({
  question,
  onAnswerSelected,
  voiceMatchPayload,
  className = '',
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Auto-respond if voice matching triggered
  React.useEffect(() => {
    if (!voiceMatchPayload || hasSubmitted) return;
    const lower = voiceMatchPayload.toLowerCase();

    // Check if voice phrase matches an option text or keywords
    const optionMatches = question.options.findIndex((opt, i) => {
      const optLower = opt.toLowerCase();
      if (lower.includes(optLower)) return true;
      if (lower.includes(`option ${String.fromCharCode(65 + i).toLowerCase()}`)) return true;
      if (lower.includes(i === 0 ? 'first' : i === 1 ? 'second' : i === 2 ? 'third' : 'fourth'))
        return true;
      return false;
    });

    if (optionMatches !== -1) {
      handleSelectOption(optionMatches);
    } else if (question.voiceKeywords) {
      const kwMatch = question.voiceKeywords.some((kw) => lower.includes(kw.toLowerCase()));
      if (kwMatch) {
        handleSelectOption(question.correctOptionIndex);
      }
    }
  }, [voiceMatchPayload, question, hasSubmitted]);

  const handleSelectOption = (idx: number) => {
    if (hasSubmitted) return;
    setSelectedIdx(idx);
    setHasSubmitted(true);
    const isCorrect = idx === question.correctOptionIndex;
    if (onAnswerSelected) {
      onAnswerSelected(idx, isCorrect);
    }
  };

  const handleReset = () => {
    setSelectedIdx(null);
    setHasSubmitted(false);
    setShowHint(false);
  };

  const isAnsweredCorrectly = selectedIdx === question.correctOptionIndex;

  return (
    <Card variant="glass" className={`p-6 sm:p-7 space-y-5 bg-surface ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <Badge variant="accent">
          <Sparkles className="w-3 h-3 mr-1" />
          Interactive Knowledge Check
        </Badge>

        {question.hint && (
          <button
            onClick={() => setShowHint((p) => !p)}
            className="text-xs text-foreground-muted hover:text-accent flex items-center gap-1 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showHint ? 'Hide Hint' : 'View Hint'}
          </button>
        )}
      </div>

      {/* Question Prompt */}
      <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug font-display">
        {question.question}
      </h3>

      {/* Hint Alert */}
      <AnimatePresence>
        {showHint && question.hint && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200"
          >
            <span className="font-bold">Hint: </span>
            {question.hint}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Answer Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.options.map((option, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const isSelected = selectedIdx === idx;
          const isTargetCorrect = idx === question.correctOptionIndex;

          let cardStyle = 'border-border/80 hover:border-accent hover:bg-surface-muted';
          if (hasSubmitted) {
            if (isTargetCorrect) {
              cardStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-bold';
            } else if (isSelected && !isTargetCorrect) {
              cardStyle = 'border-red-500 bg-red-500/10 text-red-800 dark:text-red-200';
            } else {
              cardStyle = 'border-border/40 opacity-60';
            }
          }

          return (
            <button
              key={idx}
              data-spatial-interactive={`option-${idx}`}
              onClick={() => handleSelectOption(idx)}
              disabled={hasSubmitted}
              className={`p-3.5 rounded-xl border text-left transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${cardStyle}`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-surface-muted border border-border/80 text-xs font-bold flex items-center justify-center shrink-0">
                  {letter}
                </span>
                <span className="text-xs sm:text-sm font-medium">{option}</span>
              </div>

              {hasSubmitted && isTargetCorrect && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              {hasSubmitted && isSelected && !isTargetCorrect && (
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback & Explanation Banner */}
      {hasSubmitted && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed space-y-1.5 ${
            isAnsweredCorrectly
              ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-900 dark:text-emerald-100'
              : 'border-red-500/30 bg-red-500/5 text-red-900 dark:text-red-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold flex items-center gap-1.5">
              {isAnsweredCorrectly ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Correct Answer!
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-red-500" />
                  Not quite right
                </>
              )}
            </span>

            {!isAnsweredCorrectly && (
              <button
                onClick={handleReset}
                className="text-xs text-accent font-bold hover:underline cursor-pointer"
              >
                Try Again
              </button>
            )}
          </div>
          <p className="text-xs text-foreground-muted">{question.explanation}</p>
        </motion.div>
      )}
    </Card>
  );
};
