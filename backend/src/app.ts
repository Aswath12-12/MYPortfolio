import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmetPkg from 'helmet';
import session from 'express-session';
import { env } from './config/env.js';
import { db } from './db/connection.js';
import { PostgresSessionStore } from './db/sessionStore.js';
import publicRoutes from './routes/publicRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import seoRoutes from './routes/seoRoutes.js';
import { AppError, errorHandler } from './middleware/errorHandler.js';

type HelmetFn = (options?: {
  crossOriginResourcePolicy?: { policy?: 'same-origin' | 'same-site' | 'cross-origin' };
  contentSecurityPolicy?: boolean;
}) => express.RequestHandler;

const helmet: HelmetFn =
  typeof helmetPkg === 'function'
    ? (helmetPkg as unknown as HelmetFn)
    : (helmetPkg as unknown as { default: HelmetFn }).default;

function getAllowedOrigins(): string[] {
  return env.frontendUrl
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow server-to-server / curl / same-origin requests without Origin header
        if (!origin) return cb(null, true);
        const normalizedOrigin = origin.replace(/\/+$/, '');
        const allowedOrigins = getAllowedOrigins();

        if (allowedOrigins.includes(normalizedOrigin)) {
          return cb(null, true);
        }

        // Allow localhost dev origins when not running in strict production
        if (
          !env.isProd &&
          (normalizedOrigin.startsWith('http://localhost:') ||
            normalizedOrigin.startsWith('http://127.0.0.1:'))
        ) {
          return cb(null, true);
        }

        return cb(new AppError('Not allowed by CORS', 403));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.use(
    session({
      name: env.sessionCookieName,
      secret: env.sessionSecret,
      store: new PostgresSessionStore(),
      resave: false,
      saveUninitialized: false,
      proxy: true,
      cookie: {
        httpOnly: true,
        sameSite: env.isCrossSiteHttps ? 'none' : 'lax',
        secure: env.isCrossSiteHttps,
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );

  // Serve local uploads directory ONLY in non-serverless local environments
  if (!env.isVercel) {
    try {
      fs.mkdirSync(env.uploadsDir, { recursive: true });
      app.use(
        '/uploads',
        express.static(env.uploadsDir, {
          maxAge: '7d',
          setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
          },
        })
      );
    } catch {
      // Ignore if filesystem is read-only
    }
  }

  // Health check endpoints (no sensitive DB or server details exposed)
  app.get('/health', async (_req, res) => {
    try {
      await db.query('SELECT 1');
      res.status(200).json({
        success: true,
        message: 'ASWATH.DEV API is running',
      });
    } catch {
      res.status(503).json({
        success: false,
        message: 'Service temporarily unavailable',
      });
    }
  });

  app.get('/api/health', async (_req, res) => {
    try {
      await db.query('SELECT 1');
      res.status(200).json({
        success: true,
        status: 'ok',
        message: 'ASWATH.DEV API is running',
      });
    } catch {
      res.status(503).json({
        success: false,
        status: 'error',
        message: 'Service temporarily unavailable',
      });
    }
  });

  // Routes
  app.use('/', seoRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', authRoutes);
  app.use('/api/admin', adminRoutes);

  // 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve frontend bundle only in unified non-serverless deployments
  if (!env.isVercel) {
    const frontendDist = path.join(env.rootDir, 'frontend', 'dist');
    if (fs.existsSync(frontendDist)) {
      app.use(express.static(frontendDist));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(frontendDist, 'index.html'));
      });
    }
  } else {
    app.use((_req, res) => {
      res.status(404).json({ error: 'Route not found.' });
    });
  }

  app.use(errorHandler);

  return app;
}

// Create and export the Express application for Vercel
const app = createApp();

export default app;