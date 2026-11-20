import { CalculationResult } from '@/types/calculatorTypes';

/**
 * Token types for safe arithmetic parsing (Shunting-yard algorithm).
 * Implements standard BODMAS/PEMDAS precedence without ever using eval().
 */
type TokenType = 'NUMBER' | 'OP' | 'LPAREN' | 'RPAREN';

interface Token {
  type: TokenType;
  value: string;
}

const PRECEDENCE: Record<string, number> = {
  '+': 1,
  '-': 1,
  '−': 1,
  '*': 2,
  '×': 2,
  '/': 2,
  '÷': 2,
};

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  // Normalize symbols
  const normalized = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');

  let i = 0;
  while (i < normalized.length) {
    const char = normalized[i];

    // Numbers & decimals
    if (/[\d.]/.test(char)) {
      let numStr = char;
      i++;
      while (i < normalized.length && /[\d.]/.test(normalized[i])) {
        numStr += normalized[i];
        i++;
      }
      tokens.push({ type: 'NUMBER', value: numStr });
      continue;
    }

    // Unary minus detection
    if (char === '-') {
      const prev = tokens[tokens.length - 1];
      if (!prev || prev.type === 'OP' || prev.type === 'LPAREN') {
        // Negative number
        let numStr = '-';
        i++;
        while (i < normalized.length && /[\d.]/.test(normalized[i])) {
          numStr += normalized[i];
          i++;
        }
        if (numStr === '-') {
          throw new Error('Invalid negative sign placement');
        }
        tokens.push({ type: 'NUMBER', value: numStr });
        continue;
      }
    }

    // Binary operators
    if (char in PRECEDENCE) {
      tokens.push({ type: 'OP', value: char });
      i++;
      continue;
    }

    // Parentheses
    if (char === '(') {
      tokens.push({ type: 'LPAREN', value: char });
      i++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: 'RPAREN', value: char });
      i++;
      continue;
    }

    throw new Error(`Unexpected character '${char}' in formula`);
  }

  return tokens;
}

function toRPN(tokens: Token[]): Token[] {
  const output: Token[] = [];
  const operatorStack: Token[] = [];

  for (const token of tokens) {
    if (token.type === 'NUMBER') {
      output.push(token);
    } else if (token.type === 'OP') {
      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1].type === 'OP' &&
        PRECEDENCE[operatorStack[operatorStack.length - 1].value] >= PRECEDENCE[token.value]
      ) {
        output.push(operatorStack.pop()!);
      }
      operatorStack.push(token);
    } else if (token.type === 'LPAREN') {
      operatorStack.push(token);
    } else if (token.type === 'RPAREN') {
      let matched = false;
      while (operatorStack.length > 0) {
        const top = operatorStack.pop()!;
        if (top.type === 'LPAREN') {
          matched = true;
          break;
        }
        output.push(top);
      }
      if (!matched) {
        throw new Error('Mismatched parentheses: missing opening (');
      }
    }
  }

  while (operatorStack.length > 0) {
    const top = operatorStack.pop()!;
    if (top.type === 'LPAREN' || top.type === 'RPAREN') {
      throw new Error('Mismatched parentheses in expression');
    }
    output.push(top);
  }

  return output;
}

function evaluateRPN(rpn: Token[]): number {
  const stack: number[] = [];

  for (const token of rpn) {
    if (token.type === 'NUMBER') {
      const val = parseFloat(token.value);
      if (isNaN(val)) throw new Error(`Invalid numeric literal: ${token.value}`);
      stack.push(val);
    } else if (token.type === 'OP') {
      if (stack.length < 2) {
        throw new Error('Incomplete mathematical expression');
      }
      const b = stack.pop()!;
      const a = stack.pop()!;

      switch (token.value) {
        case '+':
          stack.push(a + b);
          break;
        case '-':
          stack.push(a - b);
          break;
        case '*':
          stack.push(a * b);
          break;
        case '/':
          if (b === 0) {
            throw new Error('Cannot divide by zero');
          }
          stack.push(a / b);
          break;
        default:
          throw new Error(`Unsupported operator: ${token.value}`);
      }
    }
  }

  if (stack.length !== 1) {
    throw new Error('Incomplete expression: extra numbers without operators');
  }

  return stack[0];
}

/**
 * Shared safe expression evaluator.
 * Guarantees BODMAS order of operations, division by zero guards,
 * and graceful localized error reporting.
 */
export function calculateExpression(expression: string): CalculationResult {
  const trimmed = expression.trim();

  if (!trimmed) {
    return {
      success: false,
      error: 'Please enter a mathematical expression',
    };
  }

  try {
    const tokens = tokenize(trimmed);
    if (tokens.length === 0) {
      return { success: false, error: 'Empty expression' };
    }

    const rpn = toRPN(tokens);
    const result = evaluateRPN(rpn);

    if (!isFinite(result)) {
      return { success: false, error: 'Calculation resulted in infinite or invalid number' };
    }

    // Format clean representation (trim float rounding artifacts e.g. 0.1 + 0.2)
    const formatted = Math.abs(result) < 1e12 && Math.abs(result) > 1e-6
      ? parseFloat(result.toFixed(8)).toString()
      : result.toString();

    return {
      success: true,
      result,
      formattedResult: formatted,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Invalid mathematical expression',
    };
  }
}
