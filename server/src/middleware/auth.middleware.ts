import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { prisma } from '../db/index.js';
import { ApiResponse } from '../types/index.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export const AUTH_COOKIE_NAME = 'air_session';

/**
 * Require valid authenticated session.
 * Rejects request with 401 if unauthenticated.
 */
export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[AUTH_COOKIE_NAME] || req.headers.authorization?.replace(/^Bearer\s+/, '');

  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in.',
      timestamp: new Date().toISOString(),
    } as ApiResponse);
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Session invalid or user no longer exists.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({
      success: false,
      error: 'Session expired or token invalid.',
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  }
}

/**
 * Optional authentication middleware.
 * If token present & valid, populates req.user. If not, proceeds gracefully as guest.
 */
export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[AUTH_COOKIE_NAME] || req.headers.authorization?.replace(/^Bearer\s+/, '');

  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, name: true },
    });
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }

  next();
}
