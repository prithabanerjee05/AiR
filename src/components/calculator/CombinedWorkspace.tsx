import React, { useState } from 'react';
import { CameraPreview } from './CameraPreview';
import { Mic, Hand, ArrowRight, Layers, Sparkles } from 'lucide-react';
import { Button, Card, Badge } from '@/components/ui';

interface CombinedWorkspaceProps {
  onCommitExpression: (expr: string) => void;
  onCalculate: () => void;
}

export const CombinedWorkspace: React.FC<CombinedWorkspaceProps> = ({
  onCommitExpression,
  onCalculate,
}) => {
  const [voiceFragment, setVoiceFragment] = useState('45');
  const [gestureOperator, setGestureOperator] = useState('+');
  const [secondFragment, setSecondFragment] = useState('15');

  const combinedFormula = `${voiceFragment} ${gestureOperator} ${secondFragment}`;

  const handleApplyCombined = () => {
    onCommitExpression(combinedFormula);
    onCalculate();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Sensor Sandbox Feeds */}
        <div className="lg:col-span-5 space-y-4">
          <CameraPreview
            label="Hybrid Vision & Speech Stream"
            trackingStatus="Multimodal Fusion Active"
            enableHandTracking={true}
          >
            <div className="p-3 rounded-xl bg-surface/90 border border-border text-left space-y-2 text-xs">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase text-foreground-subtle">
                <span>Active Sensory Channels</span>
                <span className="text-accent">Fused Real-Time</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Webcam: Hand Gestures (Operators)</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span>Microphone: Speech Numbers (Digits)</span>
              </div>
            </div>
          </CameraPreview>
        </div>

        {/* Right: Hybrid Workspace Configuration */}
        <div className="lg:col-span-7 space-y-4">
          <Card variant="glass" className="p-6 bg-surface space-y-5">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div className="flex items-center gap-2 font-bold font-display text-sm text-foreground">
                <Layers className="w-4 h-4 text-accent" />
                <span>Multimodal Expression Builder</span>
              </div>
              <Badge variant="accent">
                <Sparkles className="w-3 h-3 mr-1" />
                Zero-Conflict Protocol
              </Badge>
            </div>

            {/* Visual Fusion Flow Step-by-Step */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Voice Channel */}
              <div className="p-3.5 rounded-xl bg-background-secondary border border-border space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-accent font-display">
                  <Mic className="w-3.5 h-3.5" />
                  <span>Channel A: Voice</span>
                </div>
                <input
                  type="text"
                  value={voiceFragment}
                  onChange={(e) => setVoiceFragment(e.target.value)}
                  className="w-full text-base font-mono font-bold bg-surface p-2 rounded-lg border border-border outline-none"
                  placeholder="e.g. 45"
                />
                <span className="text-[10px] text-foreground-subtle block">
                  Speak initial number
                </span>
              </div>

              {/* Gesture Channel */}
              <div className="p-3.5 rounded-xl bg-background-secondary border border-border space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 font-display">
                  <Hand className="w-3.5 h-3.5" />
                  <span>Channel B: Gesture</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {['+', '−', '×', '÷'].map((op) => (
                    <button
                      key={op}
                      onClick={() => setGestureOperator(op)}
                      className={`p-2 rounded font-mono font-bold text-xs transition-colors ${
                        gestureOperator === op
                          ? 'bg-accent text-white'
                          : 'bg-surface hover:bg-accent/10 text-foreground border border-border'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-foreground-subtle block">
                  Show operator fingers
                </span>
              </div>

              {/* Second Voice / Gesture Channel */}
              <div className="p-3.5 rounded-xl bg-background-secondary border border-border space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-accent font-display">
                  <Mic className="w-3.5 h-3.5" />
                  <span>Channel C: Term</span>
                </div>
                <input
                  type="text"
                  value={secondFragment}
                  onChange={(e) => setSecondFragment(e.target.value)}
                  className="w-full text-base font-mono font-bold bg-surface p-2 rounded-lg border border-border outline-none"
                  placeholder="e.g. 15"
                />
                <span className="text-[10px] text-foreground-subtle block">
                  Speak second term
                </span>
              </div>
            </div>

            {/* Combined Formula Result Bar */}
            <div className="p-4 rounded-2xl bg-accent-subtle/80 border border-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-accent tracking-wider font-display">
                  Unified Synchronized Expression
                </span>
                <div className="text-2xl font-mono font-bold text-foreground mt-0.5">
                  {combinedFormula}
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={handleApplyCombined}
                iconTrailing={<ArrowRight className="w-4 h-4" />}
              >
                Send & Calculate
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
