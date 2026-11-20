import { Router, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import { ApiResponse, CalculationRecord } from '../types/index.js';
import { optionalAuth, AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const calculatorRouter = Router();

const VALID_MODES = ['finger', 'voice', 'airwrite', 'combined'];

// GET /api/calculator/history
calculatorRouter.get('/history', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // If user is authenticated, isolate to their own userId; otherwise fall back to demo/guest
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    const history = await db.getCalculations(targetUserId);

    const response: ApiResponse<CalculationRecord[]> = {
      success: true,
      data: history,
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
});

// POST /api/calculator/history
calculatorRouter.post('/history', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { expression, result, mode } = req.body;

    if (!expression || result === undefined || !mode) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: expression, result, mode',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (!VALID_MODES.includes(mode)) {
      res.status(400).json({
        success: false,
        error: `Invalid mode: ${mode}. Allowed modes: ${VALID_MODES.join(', ')}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Always prioritize authenticated user's ID
    const effectiveUserId = req.user ? req.user.id : (req.body.userId || 'demo-user-1');

    const newRecord: CalculationRecord = {
      id: `calc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: effectiveUserId,
      expression: String(expression).trim(),
      result: String(result).trim(),
      mode,
      timestamp: Date.now(),
    };

    const saved = await db.addCalculation(newRecord);

    const response: ApiResponse<CalculationRecord> = {
      success: true,
      data: saved,
      timestamp: new Date().toISOString(),
    };
    res.status(201).json(response);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/calculator/history
calculatorRouter.delete('/history', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const targetUserId = req.user ? req.user.id : ((req.query.userId as string) || 'demo-user-1');
    await db.clearCalculations(targetUserId);

    const response: ApiResponse = {
      success: true,
      message: 'Calculation history cleared',
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
});
