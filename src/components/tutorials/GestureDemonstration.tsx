import React from 'react';
import {
  Video,
  Sun,
  ShieldCheck,
  Hand,
  Volume2,
  Mic,
  PenTool,
  Info,
} from 'lucide-react';
import { Badge } from '@/components/ui';

interface GestureDemonstrationProps {
  type: string;
  visualData?: Record<string, any>;
  className?: string;
}

/**
 * Visual interactive demonstration component for lesson steps.
 * Clearly models hand positioning, bi-manual roles, waveforms, and AirWrite strokes.
 * Uses transparent disclaimers: no fake computer vision claimed.
 */
export const GestureDemonstration: React.FC<GestureDemonstrationProps> = ({
  type,
  visualData,
  className = '',
}) => {
  // 1. Camera & Workspace Setup
  if (type === 'camera-setup') {
    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-accent" />
            <span className="text-sm font-bold text-foreground">Spatial Camera Calibration</span>
          </div>
          <Badge variant="neutral">Webcam Demonstration</Badge>
        </div>

        {/* Visual schematic of user sitting facing webcam */}
        <div className="relative aspect-video max-w-lg mx-auto bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex flex-col items-center justify-center p-6 text-center shadow-inner">
          {/* Simulated camera grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#38bdf810_1px,transparent_1px),linear-gradient(to_bottom,#38bdf810_1px,transparent_1px)] bg-[size:24px_24px]" />
          
          {/* Target Hand Framing Box */}
          <div className="relative z-10 w-64 h-40 border-2 border-dashed border-accent/70 rounded-2xl flex flex-col items-center justify-center p-4 bg-accent/5 backdrop-blur-xs">
            <div className="flex gap-10 items-center justify-center mb-2">
              <div className="text-center">
                <span className="text-2xl">✋</span>
                <span className="block text-[10px] font-mono text-accent mt-1">Left Hand</span>
              </div>
              <div className="text-center">
                <span className="text-2xl">🤚</span>
                <span className="block text-[10px] font-mono text-accent mt-1">Right Hand</span>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-200">
              Optimal Tracking Boundary: 45 – 70 cm
            </span>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex justify-between text-[11px] text-slate-400 font-mono">
            <span>FOV: Upper Chest & Head</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Framing Verified
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-foreground-muted">
          <div className="p-3 rounded-xl bg-surface-muted border border-border/60">
            <strong className="block text-foreground font-semibold mb-1">1. Distance</strong>
            Keep laptop 45–70 cm away at comfortable arm reach.
          </div>
          <div className="p-3 rounded-xl bg-surface-muted border border-border/60">
            <strong className="block text-foreground font-semibold mb-1">2. Height</strong>
            Camera angled level with chest so both hands stay in frame.
          </div>
          <div className="p-3 rounded-xl bg-surface-muted border border-border/60">
            <strong className="block text-foreground font-semibold mb-1">3. Privacy</strong>
            All processing runs 100% locally on your browser.
          </div>
        </div>
      </div>
    );
  }

  // 2. Lighting & Contrast Setup
  if (type === 'lighting-setup') {
    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-bold text-foreground">Lighting & Visual Contrast</span>
          </div>
          <Badge variant="accent">Best Practice</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Optimal: Diffused Frontal Light
            </div>
            <p className="text-xs text-foreground-muted leading-relaxed">
              Light illuminates your palms and facial landmarks from the front. Fingertips and knuckle joints are crisp and clearly separated.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-2">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold text-sm">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Avoid: Strong Backlighting
            </div>
            <p className="text-xs text-foreground-muted leading-relaxed">
              Windows or bright lights positioned directly behind you create dark silhouette shadows where finger joints blend into one another.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 3. Bi-Manual Hand Roles
  if (type === 'hand-roles') {
    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Hand className="w-5 h-5 text-accent" />
            <span className="text-sm font-bold text-foreground">Bi-Manual Protocol Architecture</span>
          </div>
          <Badge variant="accent">Standard Specification</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Hand: Mathematical Operators */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-sky-50/50 to-blue-50/20 border border-sky-200 dark:border-sky-900/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">Left Hand</span>
              <Badge variant="accent">Operators</Badge>
            </div>
            <div className="text-3xl text-center py-2">✋</div>
            <h4 className="font-bold text-base text-foreground text-center">Mathematical Operations</h4>
            <p className="text-xs text-foreground-muted text-center leading-relaxed">
              Triggers addition, subtraction, division, multiplication and equation evaluation based on raised finger counts.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              {['+', '−', '÷', '×', '='].map((op) => (
                <span key={op} className="w-8 h-8 rounded-lg bg-surface border border-border font-bold text-accent flex items-center justify-center text-sm shadow-xs">
                  {op}
                </span>
              ))}
            </div>
          </div>

          {/* Right Hand: Numerical Digits */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-indigo-50/50 to-purple-50/20 border border-indigo-200 dark:border-indigo-900/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Right Hand</span>
              <Badge variant="neutral">Numbers</Badge>
            </div>
            <div className="text-3xl text-center py-2">🤚</div>
            <h4 className="font-bold text-base text-foreground text-center">Numerical Input</h4>
            <p className="text-xs text-foreground-muted text-center leading-relaxed">
              Dedicated to numeric values. Raised fingers cleanly articulate numbers 0 through 9 without operator ambiguity.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              {['1', '2', '3', '4', '5'].map((num) => (
                <span key={num} className="w-8 h-8 rounded-lg bg-surface border border-border font-bold text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-xs">
                  {num}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Operator Mapping (Left Hand 1-5 fingers)
  if (type === 'operator-mapping') {
    const mappings = [
      { fingers: '1 Finger', symbol: '+', name: 'Addition', desc: 'Index finger extended' },
      { fingers: '2 Fingers', symbol: '−', name: 'Subtraction', desc: 'Index & middle fingers' },
      { fingers: '3 Fingers', symbol: '÷', name: 'Division', desc: 'Index, middle & ring' },
      { fingers: '4 Fingers', symbol: '×', name: 'Multiplication', desc: 'Four fingers upright' },
      { fingers: '5 Fingers', symbol: '=', name: 'Calculate / Equals', desc: 'Full open palm' },
    ];

    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">✋</span>
            <span className="text-sm font-bold text-foreground">Left Hand Operator Mapping</span>
          </div>
          <Badge variant="accent">Left Hand Only</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {mappings.map((m) => (
            <div
              key={m.fingers}
              className="p-3.5 rounded-xl bg-surface border border-border/80 flex flex-col items-center text-center space-y-2 hover:border-accent/40 transition-colors shadow-xs"
            >
              <span className="w-10 h-10 rounded-xl bg-accent-subtle text-accent text-xl font-bold flex items-center justify-center">
                {m.symbol}
              </span>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-foreground block">{m.fingers}</span>
                <span className="text-[11px] font-medium text-accent block">{m.name}</span>
                <span className="text-[10px] text-foreground-muted block leading-tight">{m.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 5. Hold & Commit Threshold
  if (type === 'hold-commit') {
    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-accent" />
            <span className="text-sm font-bold text-foreground">Hold & Commit Gesture Stability</span>
          </div>
          <Badge variant="neutral">Anti-Jitter Protocol</Badge>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-xl bg-surface-muted border border-border/60">
          {/* Radial progress ring illustration */}
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="8"
                className="text-border"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray="251.2"
                strokeDashoffset="62.8"
                className="text-accent transition-all duration-1000"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-xs font-bold text-foreground">0.8s</span>
              <span className="text-[9px] uppercase tracking-wider text-accent font-mono">Hold</span>
            </div>
          </div>

          <div className="space-y-2 text-xs sm:text-sm">
            <h4 className="font-bold text-foreground">Accidental Gesture Rejection</h4>
            <p className="text-foreground-muted leading-relaxed">
              When transitioning between numbers or stretching your fingers, hands move rapidly. AiR ignores gestures held for under 400 milliseconds. Once held steady for 0.8 seconds, the symbol confirms automatically.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 6. Voice Waveforms & Phrases
  if (type === 'voice-waves' || type === 'voice-phrases') {
    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-accent" />
            <span className="text-sm font-bold text-foreground">Voice Enunciation & Syntax Guide</span>
          </div>
          <Badge variant="accent">Speech-to-Formula</Badge>
        </div>

        {/* Animated Sound Wave Graphic */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex items-center justify-center gap-1.5 h-12">
            {[24, 40, 16, 48, 32, 56, 20, 44, 28, 52, 18, 36].map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}px` }}
                className="w-1.5 bg-sky-400 rounded-full animate-pulse"
              />
            ))}
          </div>
          <span className="text-xs font-mono text-sky-200">
            Listening for natural math: "Twenty-five multiplied by four"
          </span>
        </div>

        {visualData?.examples && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visualData.examples.map((ex: any, i: number) => (
              <div key={i} className="p-3 rounded-xl bg-surface-muted border border-border/80 flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-foreground block">{ex.spoken}</span>
                  <span className="text-[11px] font-mono text-accent font-semibold">{ex.parsed}</span>
                </div>
                <Badge variant="neutral">= {ex.result}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 7. Combined Multimodal Flow
  if (type === 'combined-flow') {
    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-accent" />
            <span className="text-sm font-bold text-foreground">Multimodal Fusion Workflow</span>
          </div>
          <Badge variant="accent">Combined Mode</Badge>
        </div>

        <div className="p-5 rounded-xl bg-surface-muted border border-border space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
            <span className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-800">
              🗣️ Speak "384"
            </span>
            <span className="text-foreground-muted font-bold">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-accent font-bold border border-sky-200 dark:border-sky-800">
              ✋ Gesture 4 Fingers (×)
            </span>
            <span className="text-foreground-muted font-bold">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-800">
              🗣️ Speak "12"
            </span>
            <span className="text-foreground-muted font-bold">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-800">
              ✋ Open Palm (=)
            </span>
          </div>
          <p className="text-xs text-foreground-muted text-center max-w-md mx-auto">
            Speaking complex numbers eliminates the need to hold multiple digits, while hand gestures provide instant tactile trigger control for operators.
          </p>
        </div>
      </div>
    );
  }

  // 8. AirWrite & Spatial Ink Demonstrations
  if (type === 'airwrite-canvas' || type === 'airwrite-symbols') {
    return (
      <div className={`p-6 rounded-2xl bg-surface border border-border space-y-6 ${className}`}>
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <PenTool className="w-5 h-5 text-accent" />
            <span className="text-sm font-bold text-foreground">Spatial AirWrite Gestures</span>
          </div>
          <Badge variant="accent">Optical Stylus</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-surface-muted border border-border/80 flex flex-col items-center text-center space-y-2">
            <span className="text-2xl">☝️</span>
            <span className="text-xs font-bold text-foreground">1. Index Extended</span>
            <span className="text-[11px] text-accent font-medium">Inking State</span>
            <p className="text-[10px] text-foreground-muted leading-tight">
              Draw numbers & symbols in continuous mid-air strokes.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-muted border border-border/80 flex flex-col items-center text-center space-y-2">
            <span className="text-2xl">👇</span>
            <span className="text-xs font-bold text-foreground">2. Lower Hand</span>
            <span className="text-[11px] text-slate-500 font-medium">Pen-Up / Pause</span>
            <p className="text-[10px] text-foreground-muted leading-tight">
              Lift hand away to reposition before starting next character.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-muted border border-border/80 flex flex-col items-center text-center space-y-2">
            <span className="text-2xl">✊</span>
            <span className="text-xs font-bold text-foreground">3. Form Fist</span>
            <span className="text-[11px] text-rose-500 font-medium">Erase / Clear</span>
            <p className="text-[10px] text-foreground-muted leading-tight">
              Clench fist for 1 sec to clear recent strokes or tap Undo.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Fallback Generic Demonstration Card
  return (
    <div className={`p-6 rounded-2xl bg-surface border border-border flex items-center gap-4 ${className}`}>
      <Info className="w-6 h-6 text-accent shrink-0" />
      <div className="text-xs text-foreground-muted">
        <strong className="block text-foreground text-sm font-semibold mb-0.5">Interactive Spatial Guidance</strong>
        Follow Gesti's cues above to practice hand and posture positioning.
      </div>
    </div>
  );
};
