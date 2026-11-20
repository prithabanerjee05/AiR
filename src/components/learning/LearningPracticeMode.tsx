import React, { useState } from 'react';
import {
  Trophy,
  Target,
  ChevronRight,
  ArrowLeft,
  Camera,
  CameraOff,
} from 'lucide-react';
import { PracticeDifficulty } from '@/types/learningTypes';
import { PRACTICE_EXERCISES } from '@/lib/learningData';
import { InteractiveQuestion } from './InteractiveQuestion';
import { GestureInteractionLayer } from './GestureInteractionLayer';
import { LearningCameraPreview } from './LearningCameraPreview';
import { useSharedHandTracking } from '@/context/HandTrackingContext';
import { Button, Badge } from '@/components/ui';

interface LearningPracticeModeProps {
  onBackToDashboard: () => void;
  onRecordResult: (difficulty: PracticeDifficulty, isCorrect: boolean) => void;
  stats?: {
    totalAttempted: number;
    totalCorrect: number;
  };
}

export const LearningPracticeMode: React.FC<LearningPracticeModeProps> = ({
  onBackToDashboard,
  onRecordResult,
}) => {
  const { isCameraActive, startCamera, stopCamera } = useSharedHandTracking();
  const [selectedDifficulty, setSelectedDifficulty] = useState<PracticeDifficulty>('beginner');
  const [exerciseIndex, setExerciseIndex] = useState<number>(0);
  const [completedInSession, setCompletedInSession] = useState<number>(0);
  const [correctInSession, setCorrectInSession] = useState<number>(0);

  const filtered = PRACTICE_EXERCISES.filter((e) => e.difficulty === selectedDifficulty);
  const currentEx = filtered[exerciseIndex % filtered.length] || PRACTICE_EXERCISES[0];

  const handleAnswered = (_selectedIdx: number, isCorrect: boolean) => {
    setCompletedInSession((p) => p + 1);
    if (isCorrect) setCorrectInSession((p) => p + 1);
    onRecordResult(selectedDifficulty, isCorrect);
  };

  const handleNextChallenge = () => {
    setExerciseIndex((p) => p + 1);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Spatial layer */}
      <GestureInteractionLayer
        onPinchSelect={(id) => {
          if (id.startsWith('option-')) {
            const optionBtn = document.querySelector<HTMLElement>(`[data-spatial-interactive="${id}"]`);
            if (optionBtn) {
              optionBtn.click();
            }
          } else if (id === 'practice-next-btn') {
            handleNextChallenge();
          } else if (id === 'practice-exit-btn') {
            onBackToDashboard();
          }
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <button
            data-spatial-interactive="practice-exit-btn"
            onClick={onBackToDashboard}
            className="w-9 h-9 rounded-xl border border-border/80 flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Back to Academy"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="accent">
                <Target className="w-3.5 h-3.5 mr-1" />
                Educational Subject Practice
              </Badge>
              <span className="text-[11px] text-foreground-subtle font-medium">
                Distinct from App Tutorials
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight font-display">
              Subject Practice Arena
            </h1>
          </div>
        </div>

        {/* Accuracy badge & Camera Toggle */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <Trophy className="w-4 h-4 text-accent" />
            <span>
              Session Score: {correctInSession}/{completedInSession}
              {completedInSession > 0 &&
                ` (${Math.round((correctInSession / completedInSession) * 100)}%)`}
            </span>
          </div>

          <Button
            variant={isCameraActive ? 'primary' : 'outline'}
            size="sm"
            onClick={isCameraActive ? stopCamera : startCamera}
            iconLeading={isCameraActive ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          >
            {isCameraActive ? 'Camera Active' : 'Enable Gestures'}
          </Button>
        </div>
      </div>

      {/* Live Camera Feed Preview when active */}
      {isCameraActive && (
        <div className="max-w-md mx-auto">
          <LearningCameraPreview />
        </div>
      )}

      {/* Difficulty selector tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-surface-muted/60 border border-border/80 w-fit">
        {(['beginner', 'intermediate', 'advanced'] as PracticeDifficulty[]).map((tier) => (
          <button
            key={tier}
            onClick={() => {
              setSelectedDifficulty(tier);
              setExerciseIndex(0);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
              selectedDifficulty === tier
                ? 'bg-surface text-accent shadow-sm border border-border/80'
                : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            {tier}
          </button>
        ))}
      </div>

      {/* Active Exercise */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-accent font-mono">
            {currentEx.subjectTitle} • Challenge #{(exerciseIndex % filtered.length) + 1}
          </span>
          <span className="text-xs text-foreground-muted">
            Total Available: {filtered.length} exercises
          </span>
        </div>

        {/* Wrap in InteractiveQuestion */}
        <InteractiveQuestion
          key={currentEx.id}
          question={{
            id: currentEx.id,
            question: currentEx.prompt,
            options: currentEx.options,
            correctOptionIndex: currentEx.correctIndex,
            explanation: currentEx.explanation,
            hint: currentEx.hint,
          }}
          onAnswerSelected={handleAnswered}
        />

        <div className="flex justify-end pt-2">
          <Button
            variant="primary"
            onClick={handleNextChallenge}
            iconTrailing={<ChevronRight className="w-4 h-4" />}
            data-spatial-interactive="practice-next-btn"
          >
            Next Practice Challenge
          </Button>
        </div>
      </div>
    </div>
  );
};
