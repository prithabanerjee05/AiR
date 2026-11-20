import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';
import { ApiResponse } from '../types/index.js';

export const healthRouter = Router();

healthRouter.get('/health', async (_req: Request, res: Response) => {
  const dbOk = await db.ping();
  const response: ApiResponse = {
    success: true,
    data: {
      status: 'operational',
      environment: process.env.NODE_ENV || 'development',
      database: dbOk ? 'connected' : 'degraded',
      engine: 'sqlite (prisma)',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      version: '1.0.0',
    },
    timestamp: new Date().toISOString(),
  };

  res.status(200).json(response);
});
