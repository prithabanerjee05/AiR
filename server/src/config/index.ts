import dotenv from 'dotenv';
import path from 'path';

// Load environment configuration
dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5001', 10),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'air-dev-secret-change-in-production',
  dbType: process.env.DB_TYPE || 'sqlite', // 'sqlite' | 'postgres'
  dbStoragePath: process.env.DB_STORAGE_PATH || path.resolve(process.cwd(), 'data/air.sqlite'),
  databaseUrl: process.env.DATABASE_URL || '',
  logLevel: process.env.LOG_LEVEL || 'info',
};
