import { Router, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import { ApiResponse, UserPreferences } from '../types/index.js';
import { optionalAuth, AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const preferencesRouter = Router();

const VALID_THEMES = ['blue', 'baby-pink', 'pastel-yellow', 'pastel-green', 'pastel-red'];

// Helper to sanitize & extract target userId safely
function getTargetUserId(req: AuthenticatedRequest): string {
  if (req.user && req.user.id) {
    return req.user.id;
  }
  if (req.query.userId && typeof req.query.userId === 'string') {
    return req.query.userId;
  }
  return 'demo-user-1';
}

// GET /api/preferences
// Retrieves preferences for current authenticated pilot or scoped query userId with default fallback
preferencesRouter.get('/', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = getTargetUserId(req);

    const prefs = (await db.getPreferences(userId)) || {
      userId,
      themeId: 'blue',
      soundEnabled: true,
      reducedMotion: false,
      cameraSensitivity: 1.0,
    };

    const response: ApiResponse<UserPreferences> = {
      success: true,
      data: prefs,
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
});

// PUT /api/preferences
// Updates preferences for current user
preferencesRouter.put('/', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = getTargetUserId(req);
    const { themeId, soundEnabled, reducedMotion, cameraSensitivity } = req.body;

    if (themeId && !VALID_THEMES.includes(themeId)) {
      res.status(400).json({
        success: false,
        error: `Invalid themeId: ${themeId}. Supported themes: ${VALID_THEMES.join(', ')}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const updated = await db.updatePreferences(userId, {
      themeId,
      soundEnabled,
      reducedMotion,
      cameraSensitivity,
    });

    const response: ApiResponse<UserPreferences> = {
      success: true,
      data: updated,
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
});

// GET /api/preferences/:userId (Backwards-compatibility)
preferencesRouter.get('/:userId', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const rawParam = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
    // Authenticated users strictly access their own preferences
    const userId = req.user ? req.user.id : rawParam;

    const prefs = (await db.getPreferences(userId)) || {
      userId,
      themeId: 'blue',
      soundEnabled: true,
      reducedMotion: false,
      cameraSensitivity: 1.0,
    };

    const response: ApiResponse<UserPreferences> = {
      success: true,
      data: prefs,
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
});

// PUT /api/preferences/:userId (Backwards-compatibility)
preferencesRouter.put('/:userId', optionalAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const rawParam = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
    const userId = req.user ? req.user.id : rawParam;
    const { themeId, soundEnabled, reducedMotion, cameraSensitivity } = req.body;

    if (themeId && !VALID_THEMES.includes(themeId)) {
      res.status(400).json({
        success: false,
        error: `Invalid themeId: ${themeId}. Supported themes: ${VALID_THEMES.join(', ')}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const updated = await db.updatePreferences(userId, {
      themeId,
      soundEnabled,
      reducedMotion,
      cameraSensitivity,
    });

    const response: ApiResponse<UserPreferences> = {
      success: true,
      data: updated,
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
});
