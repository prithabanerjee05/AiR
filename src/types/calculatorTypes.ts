export type CalculatorMode = 'finger' | 'voice' | 'combined' | 'airwrite';

export interface CalculationRecord {
  id: string;
  expression: string;
  result: string;
  mode: CalculatorMode;
  timestamp: number;
}

export interface CalculationResult {
  success: boolean;
  result?: number;
  formattedResult?: string;
  error?: string;
}

export type AirWriteStatus = 'idle' | 'writing' | 'paused' | 'evaluating';
