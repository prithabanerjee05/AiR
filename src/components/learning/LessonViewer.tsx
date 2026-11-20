import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Camera,
  CameraOff,
} from 'lucide-react';
import { LearningLesson, LessonStep } from '@/types/learningTypes';
import { InteractiveQuestion } from './InteractiveQuestion';
import { QuizComponent } from './QuizComponent';
import { VoiceInteractionControls } from './VoiceInteractionControls';
import { GestureInteractionLayer } from './GestureInteractionLayer';
import { LearningCameraPreview } from './LearningCameraPreview';
import { GestiGuide } from '@/components/tutorials/GestiGuide';
import { Button, Card, Badge } from '@/components/ui';
import { useSpeechInteraction, VoiceCommandMatch } from '@/hooks/useSpeechInteraction';
import { useSharedHandTracking } from '@/context/HandTrackingContext';

interface LessonViewerProps {
  lesson: LearningLesson;
  categoryTitle: string;
  isCompleted: boolean;
  onLessonComplete: (score?: { score: number; total: number }) => void;
  onExit: () => void;
}

export const LessonViewer: React.FC<LessonViewerProps> = ({
  lesson,
  categoryTitle,
  isCompleted,
  onLessonComplete,
  onExit,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [mode, setMode] = useState<'steps' | 'quiz'>('steps');
  const [voiceAnswerPayload, setVoiceAnswerPayload] = useState<string>('');

  const { isCameraActive, startCamera, stopCamera } = useSharedHandTracking();

  const totalSteps = lesson.steps.length;
  const currentStep: LessonStep = lesson.steps[currentStepIdx] || lesson.steps[0];
  const isFirstStep = currentStepIdx === 0;
  const isLastStep = currentStepIdx === totalSteps - 1;

  // Voice command dispatcher
  const handleVoiceCommand = (match: VoiceCommandMatch) => {
    switch (match.action) {
      case 'next':
        handleNextStep();
        break;
      case 'previous':
        handlePrevStep();
        break;
      case 'repeat':
        setCurrentStepIdx(0);
        break;
      case 'answer':
        if (match.payload) {
          setVoiceAnswerPayload(match.payload);
        }
        break;
    }
  };

  const {
    isSupported: isVoiceSupported,
    isListening: isVoiceListening,
    transcript,
    interimTranscript,
    errorMessage: voiceError,
    toggleListening,
  } = useSpeechInteraction(handleVoiceCommand);

  const handleNextStep = () => {
    if (isLastStep) {
      if (lesson.finalQuiz && lesson.finalQuiz.length > 0) {
        setMode('quiz');
      } else {
        onLessonComplete();
      }
    } else {
      setCurrentStepIdx((p) => p + 1);
    }
  };

  const handlePrevStep = () => {
    if (mode === 'quiz') {
      setMode('steps');
    } else if (!isFirstStep) {
      setCurrentStepIdx((p) => p - 1);
    }
  };

  const handlePinchSelect = (targetId: string) => {
    if (targetId.startsWith('option-')) {
      // Find and click the option button directly
      const optionBtn = document.querySelector<HTMLElement>(`[data-spatial-interactive="${targetId}"]`);
      if (optionBtn) {
        optionBtn.click();
      }
    } else if (targetId === 'next-step-btn') {
      handleNextStep();
    } else if (targetId === 'prev-step-btn') {
      handlePrevStep();
    } else if (targetId === 'exit-lesson-btn') {
      onExit();
    } else if (targetId === 'quiz-next-btn') {
      const nextBtn = document.querySelector<HTMLElement>('[data-spatial-interactive="quiz-next-btn"]');
      if (nextBtn) {
        nextBtn.click();
      }
    }
  };

  const handleQuizFinished = (score: number, total: number) => {
    onLessonComplete({ score, total });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* 1. Spatial Gesture Interaction Overlay */}
      <GestureInteractionLayer onPinchSelect={handlePinchSelect} />

      {/* 2. Top Header Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <button
            data-spatial-interactive="exit-lesson-btn"
            onClick={onExit}
            className="w-9 h-9 rounded-xl border border-border/80 flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            title="Exit to Learning Academy"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent font-mono">
                {categoryTitle}
              </span>
              {isCompleted && (
                <Badge variant="accent" className="bg-emerald-500/15 text-emerald-600 border-emerald-500/30">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Mastered
                </Badge>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight font-display">
              {lesson.title}
            </h1>
          </div>
        </div>

        {/* Spatial Camera & Voice Toggle Toolbar */}
        <div className="flex items-center gap-2">
          <Button
            variant={isCameraActive ? 'primary' : 'outline'}
            size="sm"
            onClick={isCameraActive ? stopCamera : startCamera}
            iconLeading={isCameraActive ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          >
            {isCameraActive ? 'Gestures Active' : 'Enable Camera'}
          </Button>
        </div>
      </div>

      {/* 3. Voice Interaction Bar */}
      <VoiceInteractionControls
        isListening={isVoiceListening}
        isSupported={isVoiceSupported}
        transcript={transcript}
        interimTranscript={interimTranscript}
        errorMessage={voiceError}
        onToggleListening={toggleListening}
      />

      {/* 3.1 Live Camera Feed & Hand Landmark Skeleton Preview (When Camera Active) */}
      {isCameraActive && (
        <div className="max-w-md mx-auto">
          <LearningCameraPreview />
        </div>
      )}

      {/* 4. Lesson Progress Tracker */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-foreground-muted">
          <span>
            {mode === 'steps'
              ? `Step ${currentStepIdx + 1} of ${totalSteps}`
              : 'Final Concept Quiz'}
          </span>
          <span>
            {mode === 'steps'
              ? `${Math.round(((currentStepIdx + 1) / (totalSteps + 1)) * 100)}% Complete`
              : '100%'}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-300 rounded-full"
            style={{
              width: `${
                mode === 'steps'
                  ? Math.round(((currentStepIdx + 1) / (totalSteps + 1)) * 100)
                  : 100
              }%`,
            }}
          />
        </div>
      </div>

      {/* 5. Gesti Guidance Cue */}
      {currentStep.gestiTip && mode === 'steps' && (
        <GestiGuide
          message={currentStep.gestiTip}
          subMessage="Use your index finger or voice commands to navigate."
        />
      )}

      {/* 6. Step Content or Final Quiz */}
      <AnimatePresence mode="wait">
        {mode === 'steps' ? (
          <motion.div
            key={`step-${currentStep.id}`}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Step Card */}
            <Card variant="glass" className="p-6 sm:p-8 space-y-6 bg-surface">
              <div className="space-y-1">
                <span className="text-xs font-bold text-accent font-mono uppercase">
                  Concept Step {currentStepIdx + 1}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground font-display">
                  {currentStep.title}
                </h2>
                {currentStep.subtitle && (
                  <p className="text-xs sm:text-sm text-foreground-muted">
                    {currentStep.subtitle}
                  </p>
                )}
              </div>

              {/* Explanation prose */}
              <p className="text-sm sm:text-base text-foreground leading-relaxed">
                {currentStep.explanation}
              </p>

              {/* Formula or Diagram Graphic Callout */}
              {currentStep.diagramType === 'formula' && currentStep.diagramData && (
                <div className="p-5 rounded-2xl bg-surface-muted border border-border/80 text-center space-y-2">
                  <div className="text-lg sm:text-xl font-mono font-bold text-accent tracking-wide">
                    {currentStep.diagramData.formula}
                  </div>
                  {currentStep.diagramData.example && (
                    <div className="text-xs text-foreground-muted font-mono">
                      Example: {currentStep.diagramData.example}
                    </div>
                  )}
                </div>
              )}

              {currentStep.diagramType === 'code' && currentStep.diagramData && (
                <div className="p-5 rounded-2xl bg-slate-900 text-sky-300 font-mono text-xs sm:text-sm space-y-2 shadow-inner">
                  <div>{currentStep.diagramData.weights}</div>
                  <div className="text-emerald-400 font-bold">{currentStep.diagramData.example}</div>
                </div>
              )}

              {/* Bullet Points */}
              {currentStep.bulletPoints && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider font-mono">
                    Key Highlights
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-foreground-muted list-disc list-inside">
                    {currentStep.bulletPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>

            {/* In-Step Knowledge Check Question */}
            {currentStep.checkQuestion && (
              <InteractiveQuestion
                question={currentStep.checkQuestion}
                voiceMatchPayload={voiceAnswerPayload}
              />
            )}

            {/* Bottom Step Navigation Bar */}
            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                onClick={handlePrevStep}
                disabled={isFirstStep}
                iconLeading={<ChevronLeft className="w-4 h-4" />}
                data-spatial-interactive="prev-step-btn"
              >
                Previous Step
              </Button>

              <Button
                variant="primary"
                onClick={handleNextStep}
                iconTrailing={<ChevronRight className="w-4 h-4" />}
                data-spatial-interactive="next-step-btn"
              >
                {isLastStep ? 'Take Final Quiz' : 'Next Step'}
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="quiz-mode"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
          >
            <QuizComponent
              title={lesson.title}
              questions={lesson.finalQuiz}
              badgeReward={lesson.badgeReward}
              onQuizComplete={handleQuizFinished}
              voicePayload={voiceAnswerPayload}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
