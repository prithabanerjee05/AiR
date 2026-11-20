import React from 'react';
import { Delete, RotateCcw, Equal, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';

interface ExpressionDisplayProps {
  expression: string;
  onChangeExpression: (val: string) => void;
  result: string | null;
  error: string | null;
  onCalculate: () => void;
  onClear: () => void;
  onUndo: () => void;
  isEvaluating?: boolean;
  statusText?: string;
}

export const ExpressionDisplay: React.FC<ExpressionDisplayProps> = ({
  expression,
  onChangeExpression,
  result,
  error,
  onCalculate,
  onClear,
  onUndo,
  isEvaluating = false,
  statusText = 'Ready for gesture input',
}) => {
  return (
    <div className="rounded-3xl border border-border/80 bg-surface p-6 shadow-xs flex flex-col justify-between space-y-4">
      {/* Top Meta Status Bar */}
      <div className="flex items-center justify-between text-xs pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-medium text-foreground-muted">{statusText}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onUndo}
            disabled={!expression}
            iconLeading={<RotateCcw className="w-3.5 h-3.5" />}
            className="text-xs text-foreground-muted hover:text-foreground"
          >
            Undo
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={!expression && !result && !error}
            iconLeading={<Delete className="w-3.5 h-3.5" />}
            className="text-xs text-foreground-muted hover:text-foreground"
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Main Formula Input & Live Preview */}
      <div className="space-y-3 py-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-foreground-subtle font-display">
          Active Formula Expression
        </div>
        <input
          type="text"
          value={expression}
          onChange={(e) => onChangeExpression(e.target.value)}
          placeholder="e.g. (25 × 4) + 12.5"
          className="w-full text-2xl sm:text-3xl md:text-4xl font-mono font-semibold tracking-tight text-foreground bg-transparent border-none outline-none placeholder:text-foreground-subtle/50"
        />
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bottom Calculated Result Area & Action */}
      <div className="pt-4 border-t border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] uppercase font-bold text-foreground-subtle tracking-wider font-display">
            Evaluated Solution
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-accent font-display tracking-tight">
            {result !== null ? result : '—'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="lg"
            onClick={onCalculate}
            disabled={!expression.trim() || isEvaluating}
            iconLeading={<Equal className="w-5 h-5" />}
            className="w-full sm:w-auto shadow-sm shadow-accent/20"
          >
            {isEvaluating ? 'Evaluating...' : 'Evaluate'}
          </Button>
        </div>
      </div>
    </div>
  );
};
