import { Router, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/index.js';
import { config } from '../config/index.js';
import { ApiResponse } from '../types/index.js';
import {
  requireAuth,
  AuthenticatedRequest,
  AUTH_COOKIE_NAME,
} from '../middleware/auth.middleware.js';

export const authRouter = Router();

// Cookie options helper
const getCookieOptions = () => ({
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: (config.env === 'production' ? 'strict' : 'lax') as 'strict' | 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
});

// Helper to generate JWT token
function generateToken(userId: string): string {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
}

// 1. POST /api/auth/register
authRouter.post('/register', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;

    // Basic presence validation
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        error: 'Name, email, and password are required.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({
        success: false,
        error: 'Please provide a valid email address.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    // Password strength check (min 8 chars)
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({
        success: false,
        error: 'Password must be at least 8 characters long.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate email
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      res.status(409).json({
        success: false,
        error: 'An account with this email address already exists.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user with default preferences
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        preferences: {
          create: {
            theme: 'blue',
            gestureSensitivity: 1.0,
            soundEnabled: true,
            reducedMotion: false,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Generate JWT & set HTTP-only cookie
    const token = generateToken(newUser.id);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: newUser,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// 2. POST /api/auth/login
authRouter.post('/login', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Email and password are required.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        createdAt: true,
      },
    });

    // Generic error to prevent email enumeration
    const invalidCredentialsResponse = () => {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    };

    if (!user || !user.passwordHash) {
      return invalidCredentialsResponse();
    }

    // Compare password hash
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return invalidCredentialsResponse();
    }

    // Generate token & set cookie
    const token = generateToken(user.id);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: safeUser,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// 3. POST /api/auth/logout
authRouter.post('/logout', (_req: AuthenticatedRequest, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: (config.env === 'production' ? 'strict' : 'lax') as 'strict' | 'lax',
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
    timestamp: new Date().toISOString(),
  } as ApiResponse);
});

// 4. GET /api/auth/me (Current Authenticated User)
authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  res.status(200).json({
    success: true,
    data: req.user,
    timestamp: new Date().toISOString(),
  } as ApiResponse);
});

// 5. PUT /api/auth/profile
authRouter.put('/profile', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({
        success: false,
        error: 'Valid name is required.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name: name.trim() },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: updated,
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});

// 6. POST /api/auth/change-password
authRouter.post('/change-password', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400).json({
        success: false,
        error: 'Current and new password are required.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      res.status(400).json({
        success: false,
        error: 'New password must be at least 8 characters long.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    });

    if (!user || !user.passwordHash) {
      res.status(400).json({
        success: false,
        error: 'Password cannot be changed for this account.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: 'Current password is incorrect.',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: req.user!.id },
      data: { passwordHash: newHash },
    });

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
      timestamp: new Date().toISOString(),
    } as ApiResponse);
  } catch (err) {
    next(err);
  }
});
