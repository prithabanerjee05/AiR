import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';
import { ApiResponse } from '../types/index.js';

export const healthRouter = Router();

healthRouter.get('/health', async (_req: Request, res: Response) => {
  const dbOk = await db.ping();
  const engine = db.getEngine();
  const httpStatus = dbOk ? 200 : 503;

  const response: ApiResponse = {
    success: dbOk,
    data: {
      status: dbOk ? 'operational' : 'degraded',
      environment: process.env.NODE_ENV || 'development',
      database: dbOk ? 'connected' : 'disconnected',
      engine,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      version: '1.0.0',
    },
    ...(!dbOk && { error: 'Database ping failed. Service is currently degraded.' }),
    timestamp: new Date().toISOString(),
  };

  res.status(httpStatus).json(response);
});
