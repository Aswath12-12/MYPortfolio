import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../..');
const backendDir = path.resolve(__dirname, '../..');

// Load backend/.env first, then root .env as fallback (no-op in serverless if unset)
dotenv.config({ path: path.join(backendDir, '.env') });
dotenv.config({ path: path.join(rootDir, '.env') });

const isVercel = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
const isProd = process.env.NODE_ENV === 'production' || isVercel;
const frontendUrl =
  process.env.FRONTEND_URL?.trim() ||
  process.env.CLIENT_URL?.trim() ||
  'http://localhost:5173';

const isHttpsFrontend = frontendUrl
  .split(',')
  .some((u) => u.trim().toLowerCase().startsWith('https://'));

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isVercel,
  isProd,
  port: Number(process.env.PORT || 5000),
  frontendUrl,
  // Legacy alias preserved for backward compatibility
  clientUrl: frontendUrl,
  isCrossSiteHttps: isVercel || (isProd && isHttpsFrontend),
  sessionSecret:
    process.env.SESSION_SECRET ||
    'dev-only-aswath-portfolio-session-secret-change-in-production',
  sessionCookieName: process.env.SESSION_COOKIE_NAME || 'aswath_admin_sid',
  databaseUrl: process.env.DATABASE_URL?.trim() || '',
  databaseSsl: process.env.DATABASE_SSL === 'true',
  pgliteMemory: process.env.PGLITE_MEMORY === 'true',
  supabaseUrl: process.env.SUPABASE_URL?.trim() || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '',
  supabaseStorageBucket:
    process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'portfolio-media',
  adminUsername: process.env.ADMIN_USERNAME?.trim() || 'aswath',
  adminEmail: process.env.ADMIN_EMAIL?.trim() || 'admin@aswath.dev.local',
  adminPassword: process.env.ADMIN_PASSWORD?.trim() || 'ChangeMe@Aswath2026!',
  maxImageSizeBytes: Number(process.env.MAX_IMAGE_SIZE_MB || 10) * 1024 * 1024,
  maxVideoSizeBytes: Number(process.env.MAX_VIDEO_SIZE_MB || 50) * 1024 * 1024,
  rootDir,
  backendDir,
  uploadsDir: path.join(backendDir, 'uploads'),
  migrationsDir: path.join(rootDir, 'database', 'migrations'),
  pgDataDir: path.join(backendDir, 'data', 'pgdata'),
};
