import React, { useState } from 'react';
import { Activity, Eye, EyeOff, Hand, Hash, Plus } from 'lucide-react';
import { DetailedGestureResult, RecognizedOperatorEvent, RecognizedNumberEvent } from '@/types/gestureTypes';

interface CalculatorDiagnosticsProps {
  expression: string;
  result: string | null;
  error: string | null;
  rightResult: DetailedGestureResult | null;
  leftResult: DetailedGestureResult | null;
  lastNumberEvent: RecognizedNumberEvent | null;
  lastOperatorEvent: RecognizedOperatorEvent | null;
  currentMode?: 'both-hands-number' | 'left-hand-operator' | 'idle';
  combinedFingerCount?: number | null;
  className?: string;
}

export const CalculatorDiagnostics: React.FC<CalculatorDiagnosticsProps> = ({
  expression,
  result,
  error,
  rightResult,
  leftResult,
  lastNumberEvent,
  lastOperatorEvent,
  currentMode = 'idle',
  combinedFingerCount,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`fixed bottom-4 left-4 z-[9999] select-none ${className}`}>
      {/* Diagnostics Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-900 text-emerald-400 border border-emerald-500/40 shadow-xl text-xs font-mono font-bold transition-all cursor-pointer backdrop-blur-md"
        title="Toggle Calculator Pipeline Diagnostics"
      >
        <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
        <span>Two-Hand Calc HUD</span>
        {isOpen ? <EyeOff className="w-3 h-3 text-slate-400" /> : <Eye className="w-3 h-3 text-slate-400" />}
      </button>

      {/* Diagnostics Drawer Panel */}
      {isOpen && (
        <div className="mt-2 w-88 p-4 rounded-2xl bg-slate-950/95 border border-emerald-500/30 text-white shadow-2xl backdrop-blur-xl text-xs font-mono space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-white/10 text-emerald-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Hand className="w-4 h-4" /> Two-Hand Tracking Pipeline
            </span>
            <span className="text-[10px] text-slate-400">diagnostics</span>
          </div>

          <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
            <span className="text-slate-400">Interaction Mode:</span>
            <span
              className={`font-bold uppercase ${
                currentMode === 'both-hands-number'
                  ? 'text-sky-400'
                  : currentMode === 'left-hand-operator'
                  ? 'text-violet-400'
                  : 'text-slate-400'
              }`}
            >
              {currentMode === 'both-hands-number'
                ? 'NUMBERS (Both Hands)'
                : currentMode === 'left-hand-operator'
                ? 'OPERATORS (Left Hand)'
                : 'WAITING'}
            </span>

            <span className="text-slate-400">Combined Count:</span>
            <span className="text-sky-300 font-bold">
              {combinedFingerCount !== null && combinedFingerCount !== undefined
                ? `${combinedFingerCount} (L:${leftResult?.fingerCount ?? 0} + R:${rightResult?.fingerCount ?? 0})`
                : '—'}
            </span>

            <span className="text-slate-400">Active Formula:</span>
            <span className="text-white font-bold truncate" title={expression || 'empty'}>
              {expression ? `"${expression}"` : '—'}
            </span>

            <span className="text-slate-400">Evaluated Result:</span>
            <span className="text-emerald-400 font-bold">{result !== null ? result : '—'}</span>

            <span className="text-slate-400">Eval Error:</span>
            <span className={`truncate ${error ? 'text-rose-400 font-bold' : 'text-slate-500'}`} title={error || 'none'}>
              {error || 'None'}
            </span>

            <span className="text-slate-400">Left Hand (L):</span>
            <span className={leftResult ? 'text-violet-300 font-bold' : 'text-slate-500'}>
              {leftResult ? `${leftResult.fingerCount} finger(s) [${leftResult.isStable ? 'STABLE' : 'SCAN'}]` : 'Not detected'}
            </span>
            <span className="text-slate-400">Right Hand (R):</span>
            <span className={rightResult ? 'text-sky-300 font-bold' : 'text-slate-500'}>
              {rightResult ? `${rightResult.fingerCount} finger(s) [${rightResult.isStable ? 'STABLE' : 'SCAN'}]` : 'Not detected'}
            </span>

            <span className="text-slate-400">Last Number Input:</span>
            <span className={lastNumberEvent ? 'text-sky-300 font-bold' : 'text-slate-500'}>
              {lastNumberEvent ? `${lastNumberEvent.number} (${lastNumberEvent.leftCount}+${lastNumberEvent.rightCount})` : 'None yet'}
            </span>

            <span className="text-slate-400">Last Operator Input:</span>
            <span className={lastOperatorEvent ? 'text-violet-300 font-bold' : 'text-slate-500'}>
              {lastOperatorEvent ? `${lastOperatorEvent.operator} (at ${new Date(lastOperatorEvent.timestamp).toLocaleTimeString()})` : 'None yet'}
            </span>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Hash className="w-3 h-3 text-sky-400" /> NUMBERS = Both Hands (0..9)
            </span>
            <span className="flex items-center gap-1">
              <Plus className="w-3 h-3 text-violet-400" /> OPERATORS = Left Only (+−×÷=)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
