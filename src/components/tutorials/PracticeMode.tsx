import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Target,
  RefreshCw,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Hand,
  Mic,
  PenTool,
  Layers,
} from 'lucide-react';
import { PracticeDifficulty, PracticeExercise } from '@/types/tutorialTypes';
import { PRACTICE_EXERCISES } from '@/lib/tutorialData';
import { Badge } from '@/components/ui';

interface PracticeModeProps {
  onBackToTutorials: () => void;
}

/**
 * Practice Mode — Separate from Guided Tutorial Mode.
 * Focuses on repeatable exercises, random mathematical challenges,
 * difficulty tiers (beginner, intermediate, advanced), and practice feedback.
 */
export const PracticeMode: React.FC<PracticeModeProps> = ({
  onBackToTutorials,
}) => {
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<PracticeDifficulty>('beginner');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [userSolved, setUserSolved] = useState<boolean | null>(null);

  const filteredExercises = PRACTICE_EXERCISES.filter(
    (e) => e.difficulty === selectedDifficulty
  );

  const currentExercise: PracticeExercise =
    filteredExercises[currentExerciseIndex % filteredExercises.length] ||
    PRACTICE_EXERCISES[0];

  const handleNextChallenge = () => {
    setShowHint(false);
    setUserSolved(null);
    setCurrentExerciseIndex((prev) => prev + 1);
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'finger':
        return <Hand className="w-4 h-4 text-accent" />;
      case 'voice':
        return <Mic className="w-4 h-4 text-indigo-500" />;
      case 'airwrite':
        return <PenTool className="w-4 h-4 text-emerald-500" />;
      case 'combined':
        return <Layers className="w-4 h-4 text-amber-500" />;
      default:
        return <Target className="w-4 h-4 text-accent" />;
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header & Mode Explanation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="accent">
              <Trophy className="w-3.5 h-3.5 mr-1" />
              Repeatable Training Sandbox
            </Badge>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight font-display">
            Practice Arena
          </h2>
          <p className="text-xs sm:text-sm text-foreground-muted mt-1">
            Hone your muscle memory, test gesture speeds, and master zero-touch calculations.
          </p>
        </div>

        <button
          onClick={onBackToTutorials}
          className="self-start sm:self-auto px-4 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
        >
          Exit to Guided Lessons
        </button>
      </div>

      {/* Difficulty Tier Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-surface border border-border/80">
        <span className="text-xs font-bold text-foreground font-mono uppercase tracking-wider">
          Select Difficulty Tier:
        </span>
        <div className="flex items-center gap-2">
          {(['beginner', 'intermediate', 'advanced'] as PracticeDifficulty[]).map(
            (tier) => (
              <button
                key={tier}
                onClick={() => {
                  setSelectedDifficulty(tier);
                  setCurrentExerciseIndex(0);
                  setShowHint(false);
                  setUserSolved(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                  selectedDifficulty === tier
                    ? 'bg-accent text-accent-foreground shadow-xs'
                    : 'bg-surface-muted text-foreground-muted hover:text-foreground border border-border/60'
                }`}
              >
                {tier}
              </button>
            )
          )}
        </div>
      </div>

      {/* Practice Challenge Card */}
      <motion.div
        key={`${selectedDifficulty}-${currentExerciseIndex}`}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="p-6 sm:p-8 rounded-3xl bg-surface border border-border/80 shadow-md space-y-6 bg-radial-gradient"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-accent-subtle">
              {getModeIcon(currentExercise.mode)}
            </span>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent capitalize">
              {currentExercise.mode} Mode Challenge
            </span>
          </div>

          <Badge variant="neutral" className="capitalize">
            {currentExercise.difficulty} Tier
          </Badge>
        </div>

        {/* Challenge Prompt */}
        <div className="space-y-2 py-4">
          <span className="text-xs uppercase tracking-wider text-foreground-muted font-bold block font-mono">
            Exercise Goal
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-foreground font-display">
            {currentExercise.prompt}
          </h3>
        </div>

        {/* Target Expression & Expected Result Box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-surface-muted border border-border/60">
          <div>
            <span className="text-[11px] text-foreground-muted font-mono block">
              Target Formula
            </span>
            <span className="text-lg font-mono font-bold text-accent">
              {currentExercise.targetExpression}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-foreground-muted font-mono block">
              Expected Evaluation
            </span>
            <span className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400">
              = {currentExercise.expectedResult}
            </span>
          </div>
        </div>

        {/* Hint Box (Collapsible) */}
        {showHint ? (
          <div className="p-4 rounded-xl bg-accent/5 border border-accent/20 text-xs text-foreground space-y-1">
            <span className="font-bold text-accent flex items-center gap-1 font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              Practice Hint
            </span>
            <p className="text-foreground-muted leading-relaxed">
              {currentExercise.hint}
            </p>
          </div>
        ) : (
          <button
            onClick={() => setShowHint(true)}
            className="text-xs text-accent hover:underline flex items-center gap-1 cursor-pointer font-medium"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Need a hint on hand gestures or voice command?
          </button>
        )}

        {/* Simulated Practice Simulator / Action Bar */}
        <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setUserSolved(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              I Performed This Gesture
            </button>
            <button
              onClick={() => setUserSolved(false)}
              className="px-3.5 py-2 rounded-xl border border-border text-xs font-semibold text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Need More Practice
            </button>
          </div>

          <button
            onClick={handleNextChallenge}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-105 active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            Next Exercise
            <RefreshCw className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>

        {/* Feedback Banner */}
        {userSolved === true && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Outstanding! Regular repetitive practice builds automatic spatial muscle memory.
            </span>
          </div>
        )}
        {userSolved === false && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Take your time. Check the guided lesson for this mode or review camera distance.
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
};
