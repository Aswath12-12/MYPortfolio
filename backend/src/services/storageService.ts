import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { db } from '../db/connection.js';
import { AppError } from '../middleware/errorHandler.js';

export const ALLOWED_MEDIA_CATEGORIES = [
  'profile',
  'project',
  'screenshot',
  'certificate',
  'event',
  'internship',
  'game_art',
  'video',
  'resume',
  'other',
] as const;

export type MediaCategory = (typeof ALLOWED_MEDIA_CATEGORIES)[number];

const MIME_TO_EXTENSIONS: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
  'image/x-icon': ['.ico'],
  'image/vnd.microsoft.icon': ['.ico'],
  'application/pdf': ['.pdf'],
  'video/mp4': ['.mp4'],
  'video/webm': ['.webm'],
  'video/quicktime': ['.mov'],
};

let supabaseClient: SupabaseClient | null = null;

function getSupabase(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;
  if (env.supabaseUrl && env.supabaseServiceRoleKey) {
    supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    return supabaseClient;
  }
  return null;
}

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxVideoSizeBytes,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = MIME_TO_EXTENSIONS[file.mimetype];
    if (!allowedExts || !allowedExts.includes(ext)) {
      cb(
        new Error(
          `INVALID_FILE_TYPE: Unsupported or mismatched file type (${file.mimetype} / ${ext}). Allowed: JPG, PNG, WEBP, GIF, ICO, PDF, MP4, WEBM, MOV.`
        )
      );
      return;
    }
    cb(null, true);
  },
});

export interface MediaAssetRecord {
  id: number;
  file_name: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  category: MediaCategory;
  storage_provider: 'local' | 'supabase';
  storage_path: string;
  public_url: string;
  alt_text: string;
  uploaded_by: number | null;
  created_at: string;
}

export async function saveUploadedFile(params: {
  file: Express.Multer.File;
  category: MediaCategory;
  altText?: string;
  adminId?: number | null;
}): Promise<MediaAssetRecord> {
  const { file, category, altText = '', adminId = null } = params;

  const isVideo = file.mimetype.startsWith('video/');
  const maxBytes = isVideo ? env.maxVideoSizeBytes : env.maxImageSizeBytes;
  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    throw new AppError(
      `File "${file.originalname}" exceeds the ${limitMb}MB limit for ${isVideo ? 'videos' : 'images/documents'}.`,
      413
    );
  }

  const ext = path.extname(file.originalname).toLowerCase();
  const safeBase = path
    .basename(file.originalname, ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'asset';

  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeBase}${ext}`;
  const relativeStoragePath = `${category}/${uniqueName}`;

  const supabase = getSupabase();
  let storageProvider: 'local' | 'supabase' = 'local';
  let publicUrl = '';

  if (supabase) {
    const { error } = await supabase.storage
      .from(env.supabaseStorageBucket)
      .upload(relativeStoragePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });
    if (error) {
      throw new AppError(`Supabase storage upload failed: ${error.message}`, 502);
    }
    const { data } = supabase.storage
      .from(env.supabaseStorageBucket)
      .getPublicUrl(relativeStoragePath);
    storageProvider = 'supabase';
    publicUrl = data.publicUrl;
  } else {
    if (env.isVercel || env.isProd) {
      throw new AppError(
        'Persistent object storage is not configured. Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_STORAGE_BUCKET for production uploads.',
        503
      );
    }
    const targetDir = path.join(env.uploadsDir, category);
    fs.mkdirSync(targetDir, { recursive: true });
    const fullDiskPath = path.join(targetDir, uniqueName);
    fs.writeFileSync(fullDiskPath, file.buffer);
    storageProvider = 'local';
    publicUrl = `/uploads/${category}/${uniqueName}`;
  }

  const insertRes = await db.query<MediaAssetRecord>(
    `INSERT INTO media_assets (
      file_name, original_name, mime_type, file_size, category,
      storage_provider, storage_path, public_url, alt_text, uploaded_by
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *`,
    [
      uniqueName,
      file.originalname.slice(0, 250),
      file.mimetype,
      file.size,
      category,
      storageProvider,
      relativeStoragePath,
      publicUrl,
      altText.slice(0, 250),
      adminId,
    ]
  );

  return insertRes.rows[0];
}

export async function deleteMediaAsset(id: number): Promise<boolean> {
  const existing = await db.query<MediaAssetRecord>(
    'SELECT * FROM media_assets WHERE id = $1',
    [id]
  );
  if (existing.rows.length === 0) return false;

  const asset = existing.rows[0];
  if (asset.storage_provider === 'supabase') {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.storage
        .from(env.supabaseStorageBucket)
        .remove([asset.storage_path]);
    }
  } else {
    const diskPath = path.resolve(env.uploadsDir, asset.storage_path);
    const uploadsRoot = path.resolve(env.uploadsDir);
    if (diskPath.startsWith(uploadsRoot) && fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }
  }

  await db.query('DELETE FROM media_assets WHERE id = $1', [id]);
  return true;
}
