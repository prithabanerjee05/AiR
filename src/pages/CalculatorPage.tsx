import React, { useState, useEffect } from 'react';
import {
  CalculatorHeader,
  CalculatorModeSelector,
  ExpressionDisplay,
  FingerCountWorkspace,
  VoiceWorkspace,
  CombinedWorkspace,
  AirWriteWorkspace,
  CalculationHistory,
} from '@/components/calculator';
import { CalculatorMode, CalculationRecord } from '@/types/calculatorTypes';
import { calculateExpression } from '@/lib/calculatorEngine';
import { AppRoute } from '@/hooks/useRouter';
import { fetchApi } from '@/lib/apiClient';

interface CalculatorPageProps {
  onNavigate: (route: AppRoute) => void;
}

const LOCAL_STORAGE_HISTORY_KEY = 'air_calculator_history_v1';

export const CalculatorPage: React.FC<CalculatorPageProps> = ({ onNavigate }) => {
  const [currentMode, setCurrentMode] = useState<CalculatorMode>('finger');
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [records, setRecords] = useState<CalculationRecord[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return [
      {
        id: 'init-1',
        expression: '(25 × 4) + 12',
        result: '112',
        mode: 'voice',
        timestamp: Date.now() - 1000 * 60 * 15,
      },
      {
        id: 'init-2',
        expression: '125 ÷ 5',
        result: '25',
        mode: 'finger',
        timestamp: Date.now() - 1000 * 60 * 45,
      },
    ];
  });

  // Load calculator history from backend on mount
  useEffect(() => {
    let isMounted = true;
    async function fetchRemoteHistory() {
      try {
        const res = await fetchApi<CalculationRecord[]>('/calculator/history');
        if (isMounted && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setRecords(res.data);
          try {
            localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(res.data));
          } catch {}
        }
      } catch (err) {
        console.warn('Backend calculator history fetch fallback:', err);
      }
    }

    fetchRemoteHistory();
    return () => {
      isMounted = false;
    };
  }, []);

  // Save to local storage on record change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(records));
    } catch {}
  }, [records]);

  // Execute mathematical evaluation using shared engine
  const handleCalculate = () => {
    if (!expression.trim()) return;
    setIsEvaluating(true);
    setError(null);

    // Simulate brief asynchronous spatial neural pipeline resolution
    setTimeout(() => {
      const evalResult = calculateExpression(expression);
      if (evalResult.success && evalResult.formattedResult !== undefined) {
        setResult(evalResult.formattedResult);
        setError(null);

        // Append to history
        const newRecord: CalculationRecord = {
          id: `calc-${Date.now()}`,
          expression,
          result: evalResult.formattedResult,
          mode: currentMode,
          timestamp: Date.now(),
        };
        setRecords((prev) => [newRecord, ...prev]);

        // Post to backend API
        fetchApi<CalculationRecord>('/calculator/history', {
          method: 'POST',
          body: JSON.stringify({
            expression,
            result: evalResult.formattedResult,
            mode: currentMode,
          }),
        }).catch((err) => {
          console.warn('Failed to persist calculation to backend:', err);
        });
      } else {
        setResult(null);
        setError(evalResult.error || 'Failed to evaluate expression');
      }
      setIsEvaluating(false);
    }, 180);
  };

  const handleClear = () => {
    setExpression('');
    setResult(null);
    setError(null);
  };

  const handleUndo = () => {
    setExpression((prev) => prev.slice(0, -1).trimEnd());
  };

  const handleAppendNumber = (digit: string) => {
    setError(null);
    setExpression((prev) => {
      // If previous ended with space from operator (e.g. "2 + "), append directly "2 + 3"
      return prev + digit;
    });
  };

  const handleAppendOperator = (op: string) => {
    setError(null);
    const cleanOp = op.trim();
    setExpression((prev) => {
      const trimmed = prev.trimEnd();
      // If expression is empty, allow '-' for negative number
      if (!trimmed) {
        return cleanOp === '-' || cleanOp === '−' ? '−' : '';
      }
      // Check if last token is already an operator
      const lastChar = trimmed.slice(-1);
      if (['+', '-', '−', '*', '×', '/', '÷'].includes(lastChar)) {
        // Replace existing trailing operator
        const withoutTrailingOp = trimmed.replace(/[\+\-−\*×\/÷]\s*$/, '');
        return `${withoutTrailingOp} ${cleanOp} `;
      }
      return `${trimmed} ${cleanOp} `;
    });
  };

  const handleCommitExpression = (newExpr: string) => {
    setExpression(newExpr);
  };

  const handleSelectRecord = (record: CalculationRecord) => {
    setExpression(record.expression);
    setResult(record.result);
    setCurrentMode(record.mode);
  };

  const handleClearHistory = () => {
    setRecords([]);
    try {
      localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
    } catch {}
    fetchApi('/calculator/history', { method: 'DELETE' }).catch((err) => {
      console.warn('Failed to clear calculator history on backend:', err);
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col text-foreground antialiased selection:bg-accent/15 selection:text-accent">
      {/* 1. Header with direct Dashboard, Tutorial, History, and Settings triggers */}
      <CalculatorHeader
        onBackToDashboard={() => onNavigate('dashboard')}
        onOpenTutorials={() => onNavigate('tutorials')}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => onNavigate('settings')}
        historyCount={records.length}
      />

      {/* 2. Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Mode Selector Tabs (Finger Count, Voice, Combined, AirWrite) */}
        <CalculatorModeSelector
          currentMode={currentMode}
          onSelectMode={(mode) => {
            setCurrentMode(mode);
            setError(null);
          }}
        />

        {/* Primary Unified Expression & Result Display */}
        <ExpressionDisplay
          expression={expression}
          onChangeExpression={(val) => {
            setExpression(val);
            setError(null);
          }}
          result={result}
          error={error}
          onCalculate={handleCalculate}
          onClear={handleClear}
          onUndo={handleUndo}
          isEvaluating={isEvaluating}
          statusText={
            currentMode === 'finger'
              ? 'Finger Count: Right hand digits, Left hand operators'
              : currentMode === 'voice'
              ? 'Voice Mode: Speech recognition active'
              : currentMode === 'combined'
              ? 'Combined Mode: Multimodal voice & gesture fusion'
              : 'AirWrite: Index finger writing active'
          }
        />

        {/* 3. Dedicated Mode Workspaces */}
        <div className="pt-2">
          {currentMode === 'finger' && (
            <FingerCountWorkspace
              expression={expression}
              result={result}
              error={error}
              onAppendNumber={handleAppendNumber}
              onAppendOperator={handleAppendOperator}
              onCalculate={handleCalculate}
            />
          )}

          {currentMode === 'voice' && (
            <VoiceWorkspace
              onCommitExpression={handleCommitExpression}
              onCalculate={handleCalculate}
            />
          )}

          {currentMode === 'combined' && (
            <CombinedWorkspace
              onCommitExpression={handleCommitExpression}
              onCalculate={handleCalculate}
            />
          )}

          {currentMode === 'airwrite' && (
            <AirWriteWorkspace
              onCommitExpression={handleCommitExpression}
              onCalculate={handleCalculate}
            />
          )}
        </div>
      </main>

      {/* 4. Calculation History Side Drawer */}
      <CalculationHistory
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        records={records}
        onSelectRecord={handleSelectRecord}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
};
