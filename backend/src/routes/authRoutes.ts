import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { logAdminActivity } from '../utils/audit.js';
import { env } from '../config/env.js';
import { createRateLimiter } from '../utils/rateLimit.js';

const router = Router();

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many login attempts. Please wait 15 minutes and try again.',
  },
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Username or email is required').max(255),
  password: z.string().min(1, 'Password is required').max(255),
});

router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.parse(req.body);
    const identifier = parsed.identifier.toLowerCase();

    const userRes = await db.query<{
      id: number;
      username: string;
      email: string;
      password_hash: string;
      role: 'super_admin' | 'editor';
      is_active: boolean;
    }>(
      `SELECT id, username, email, password_hash, role, is_active
       FROM admin_users
       WHERE LOWER(username) = $1 OR LOWER(email) = $1
       LIMIT 1`,
      [identifier]
    );

    const admin = userRes.rows[0];
    if (!admin || !admin.is_active) {
      throw new AppError('Invalid credentials.', 401);
    }

    const matches = await bcrypt.compare(parsed.password, admin.password_hash);
    if (!matches) {
      await logAdminActivity({
        adminId: admin.id,
        action: 'LOGIN_FAILED',
        entityType: 'admin_users',
        entityId: admin.id,
        ipAddress: req.ip,
      });
      throw new AppError('Invalid credentials.', 401);
    }

    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) return reject(err);
        req.session.adminUser = {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
        };
        req.session.save((saveErr) => {
          if (saveErr) return reject(saveErr);
          resolve();
        });
      });
    });

    await db.query('UPDATE admin_users SET last_login_at = NOW() WHERE id = $1', [
      admin.id,
    ]);

    await logAdminActivity({
      adminId: admin.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'admin_users',
      entityId: admin.id,
      ipAddress: req.ip,
    });

    res.json({
      user: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
      },
    });
  })
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const adminId = req.session?.adminUser?.id ?? null;
    if (adminId) {
      await logAdminActivity({
        adminId,
        action: 'LOGOUT',
        entityType: 'admin_users',
        entityId: adminId,
        ipAddress: req.ip,
      });
    }

    await new Promise<void>((resolve) => {
      req.session.destroy(() => {
        res.clearCookie(env.sessionCookieName, {
          httpOnly: true,
          sameSite: env.isCrossSiteHttps ? 'none' : 'lax',
          secure: env.isCrossSiteHttps,
        });
        resolve();
      });
    });

    res.json({ message: 'Logged out successfully.' });
  })
);

router.get('/me', requireAdmin, (req, res) => {
  res.json({ user: req.session.adminUser });
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters long')
    .max(200),
});

router.put(
  '/password',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const adminId = req.session.adminUser!.id;
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

    const userRes = await db.query<{ password_hash: string }>(
      'SELECT password_hash FROM admin_users WHERE id = $1',
      [adminId]
    );
    const currentHash = userRes.rows[0]?.password_hash;
    if (!currentHash || !(await bcrypt.compare(currentPassword, currentHash))) {
      throw new AppError('Current password is incorrect.', 400);
    }

    const nextHash = await bcrypt.hash(newPassword, 12);
    await db.query(
      'UPDATE admin_users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [nextHash, adminId]
    );

    await logAdminActivity({
      adminId,
      action: 'PASSWORD_CHANGED',
      entityType: 'admin_users',
      entityId: adminId,
      ipAddress: req.ip,
    });

    res.json({ message: 'Password updated successfully.' });
  })
);

export default router;
