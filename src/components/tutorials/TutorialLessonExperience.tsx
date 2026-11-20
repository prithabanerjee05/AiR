import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  X,
} from 'lucide-react';
import { TutorialLesson } from '@/types/tutorialTypes';
import { GestiGuide } from './GestiGuide';
import { GestureDemonstration } from './GestureDemonstration';
import { Badge } from '@/components/ui';

interface TutorialLessonProps {
  lesson: TutorialLesson;
  categoryTitle: string;
  isCompleted: boolean;
  initialStepIndex?: number;
  onComplete: () => void;
  onRepeat: () => void;
  onExit: () => void;
}

/**
 * Standardized Tutorial Lesson Experience.
 * Provides lesson progression, step indicator, Gesti guidance cues,
 * previous/next controls, repeat lesson, and exit tutorial action.
 */
export const TutorialLessonExperience: React.FC<TutorialLessonProps> = ({
  lesson,
  categoryTitle,
  isCompleted,
  initialStepIndex = 0,
  onComplete,
  onRepeat,
  onExit,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(
    Math.min(initialStepIndex, lesson.steps.length - 1)
  );

  const currentStep = lesson.steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === lesson.steps.length - 1;
  const progressPercent = Math.round(
    ((currentStepIndex + 1) / lesson.steps.length) * 100
  );

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleRepeatClick = () => {
    setCurrentStepIndex(0);
    onRepeat();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Navigation & Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="w-9 h-9 rounded-xl border border-border/80 flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Exit to Tutorial Overview"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-accent">
                {categoryTitle}
              </span>
              <span className="text-border">•</span>
              <span className="text-xs text-foreground-muted">
                Step {currentStepIndex + 1} of {lesson.steps.length}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight font-display">
              {lesson.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {isCompleted && (
            <Badge variant="success">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              Finished
            </Badge>
          )}
          <button
            onClick={handleRepeatClick}
            className="px-3 py-1.5 rounded-xl border border-border text-foreground-muted hover:text-foreground hover:bg-surface-muted text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Repeat Lesson
          </button>
          <button
            onClick={onExit}
            className="p-2 rounded-xl text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Exit Tutorial"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-foreground-muted">
          <span>Lesson Progress</span>
          <span className="font-mono font-semibold">{progressPercent}%</span>
        </div>
        <div className="w-full bg-border/60 h-2 rounded-full overflow-hidden">
          <motion.div
            className="bg-accent h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Current Step Content Container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          {/* Step Header */}
          <div className="p-6 rounded-2xl bg-surface border border-border/80 shadow-xs space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="accent">Instruction</Badge>
              <h3 className="text-lg font-bold text-foreground font-display">
                {currentStep.title}
              </h3>
            </div>
            <p className="text-sm text-foreground-muted leading-relaxed max-w-2xl">
              {currentStep.description}
            </p>
          </div>

          {/* Gesti Guided Advice / Tip Bubble */}
          {currentStep.gestiTip && (
            <GestiGuide
              message={currentStep.gestiTip}
              subMessage="Follow Gesti's cues to build muscle memory."
            />
          )}

          {/* Interactive Visual Demonstration */}
          <GestureDemonstration
            type={currentStep.demonstrationType}
            visualData={currentStep.visualData}
          />
        </motion.div>
      </AnimatePresence>

      {/* Footer Navigation Controls */}
      <div className="flex items-center justify-between pt-6 border-t border-border/80">
        <button
          onClick={handlePrevious}
          disabled={isFirstStep}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
            isFirstStep
              ? 'opacity-40 cursor-not-allowed border-border text-foreground-muted'
              : 'border-border/80 hover:bg-surface-muted text-foreground'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          Previous Step
        </button>

        {/* Step Indicator Bullets */}
        <div className="flex items-center gap-1.5">
          {lesson.steps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStepIndex(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentStepIndex
                  ? 'w-6 bg-accent'
                  : idx < currentStepIndex
                  ? 'w-2 bg-accent/40'
                  : 'w-2 bg-border'
              }`}
              title={`Jump to step ${idx + 1}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs cursor-pointer"
        >
          {isLastStep ? (
            <>
              Complete Lesson
              <CheckCircle2 className="w-4 h-4 ml-1" />
            </>
          ) : (
            <>
              Next Step
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
