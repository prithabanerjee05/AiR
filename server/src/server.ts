import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { errorHandler, notFoundHandler, requestLogger } from './middleware/index.js';
import { healthRouter } from './modules/health.router.js';
import { authRouter } from './modules/auth.router.js';
import { calculatorRouter } from './modules/calculator.router.js';
import { preferencesRouter } from './modules/preferences.router.js';
import { artworkRouter } from './modules/artwork.router.js';
import { learningRouter } from './modules/learning.router.js';

export function createApp(): express.Application {
  const app = express();

  // Security & Core Middleware
  const allowedOrigins = [
    config.corsOrigin,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ];

  // If in production and CORS_ORIGIN contains multiple origins separated by comma
  if (process.env.CORS_ORIGIN && process.env.CORS_ORIGIN.includes(',')) {
    process.env.CORS_ORIGIN.split(',').forEach((o) => {
      const trimmed = o.trim();
      if (trimmed && !allowedOrigins.includes(trimmed)) {
        allowedOrigins.push(trimmed);
      }
    });
  }

  // Basic security headers (no external dependency needed)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || config.env !== 'production') {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  }));
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(requestLogger);

  // Health and System Diagnostics
  app.use('/api', healthRouter);

  // Auth Router
  app.use('/api/auth', authRouter);

  // Module Routers
  app.use('/api/calculator', calculatorRouter);
  app.use('/api/preferences', preferencesRouter);
  app.use('/api/artworks', artworkRouter);
  app.use('/api/learning', learningRouter);

  // Error Handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export function startServer(): void {
  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(`=========================================`);
    console.log(`🚀 AiR Backend Server is operational`);
    console.log(`📡 URL: http://localhost:${config.port}`);
    console.log(`🩺 Health: http://localhost:${config.port}/api/health`);
    console.log(`🌍 Environment: ${config.env}`);
    console.log(`=========================================`);
  });

  const shutdown = () => {
    console.log('\n[Server] Graceful shutdown initiated...');
    server.close(() => {
      console.log('[Server] Closed successfully.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

// Start if executed directly
if (process.argv[1]?.endsWith('server.ts') || process.argv[1]?.endsWith('server.js')) {
  startServer();
}
