import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { getDatabaseStatus } from './config/db.ts';
import { env } from './config/env.ts';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.ts';
import adminRoutes from './routes/adminRoutes.ts';
import advisorRoutes from './routes/advisorRoutes.ts';
import authRoutes from './routes/authRoutes.ts';
import bookingRoutes from './routes/bookingRoutes.ts';
import calculatorRoutes from './routes/calculatorRoutes.ts';
import financialHealthRoutes from './routes/financialHealthRoutes.ts';
import financialProfileRoutes from './routes/financialProfileRoutes.ts';
import goalRoutes from './routes/goalRoutes.ts';
import learningRoutes from './routes/learningRoutes.ts';
import recommendationRoutes from './routes/recommendationRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import { checkFlaskHealth } from './services/flaskClient.ts';

export function createApiApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  const allowedOrigins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    env.appUrl,
  ]);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.has(origin) || (origin.startsWith('https://') && origin.endsWith('.run.app'))) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));

  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', generalLimiter);

  app.get('/api/health', async (_req, res) => {
    const flask = await checkFlaskHealth();
    res.json({
      success: true,
      service: 'wealthwise-express-api',
      database: getDatabaseStatus(),
      recommendationEngine: flask,
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/financial-profile', financialProfileRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/financial-health', financialHealthRoutes);
  app.use('/api/goals', goalRoutes);
  app.use('/api/calculators', calculatorRoutes);
  app.use('/api/learning', learningRoutes);
  app.use('/api/advisors', advisorRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}
