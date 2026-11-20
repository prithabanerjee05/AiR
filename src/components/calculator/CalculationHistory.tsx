import React from 'react';
import { X, Trash2, ArrowUpRight, Calculator, Clock } from 'lucide-react';
import { CalculationRecord } from '@/types/calculatorTypes';
import { Button } from '@/components/ui';

interface CalculationHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  records: CalculationRecord[];
  onSelectRecord: (record: CalculationRecord) => void;
  onClearHistory: () => void;
}

export const CalculationHistory: React.FC<CalculationHistoryProps> = ({
  isOpen,
  onClose,
  records,
  onSelectRecord,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/20 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Container */}
      <div className="relative w-full max-w-md h-full bg-surface border-l border-border shadow-2xl flex flex-col z-10">
        {/* Top Header */}
        <div className="h-16 px-6 border-b border-border/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-accent" />
            <span className="font-bold font-display text-foreground text-sm">
              Calculation History
            </span>
            <span className="text-xs text-foreground-subtle">
              ({records.length})
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-foreground-muted hover:text-foreground hover:bg-background-secondary"
            aria-label="Close history drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Records List Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {records.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-foreground-muted">
              <Clock className="w-10 h-10 text-border" />
              <p className="text-sm font-semibold text-foreground">
                No Calculations Yet
              </p>
              <p className="text-xs text-foreground-subtle max-w-xs">
                Perform calculations using Finger Count, Voice, Combined, or AirWrite modes to build your session history.
              </p>
            </div>
          ) : (
            records.map((rec) => (
              <div
                key={rec.id}
                onClick={() => {
                  onSelectRecord(rec);
                  onClose();
                }}
                className="p-4 rounded-2xl bg-background-secondary hover:bg-accent-subtle/70 border border-border/80 transition-all cursor-pointer group space-y-2"
              >
                <div className="flex items-center justify-between text-[11px] text-foreground-subtle">
                  <span className="capitalize font-medium text-accent">
                    {rec.mode} Mode
                  </span>
                  <span>{new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="font-mono text-base font-semibold text-foreground truncate max-w-[240px]">
                    {rec.expression}
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-foreground-subtle group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <div className="font-mono text-xl font-bold text-accent">
                  = {rec.result}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {records.length > 0 && (
          <div className="p-4 border-t border-border/80 bg-background-secondary/40 flex items-center justify-between">
            <span className="text-[11px] text-foreground-subtle">
              Saved locally on this device
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={onClearHistory}
              iconLeading={<Trash2 className="w-3.5 h-3.5" />}
              className="text-xs text-red-600 hover:text-red-700 hover:bg-red-500/10 border-red-500/20"
            >
              Clear History
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
