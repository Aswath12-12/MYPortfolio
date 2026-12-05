import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { requireAdmin } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logAdminActivity } from '../utils/audit.js';
import {
  sanitizePlainText,
  sanitizeStringArray,
  sanitizeUrl,
  slugify,
} from '../utils/sanitize.js';
import {
  ALLOWED_MEDIA_CATEGORIES,
  deleteMediaAsset,
  MediaCategory,
  saveUploadedFile,
  uploadMiddleware,
} from '../services/storageService.js';

const router = Router();
router.use(requireAdmin);

const publishStatusEnum = z.enum(['draft', 'published', 'archived']);

function parseId(raw: unknown): number {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(str);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError('Invalid resource ID.', 400);
  }
  return num;
}

// ==================================================
// 1. OVERVIEW & ACTIVITY LOGS
// ==================================================
router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [
      projectsRes,
      skillsRes,
      achievementsRes,
      certificationsRes,
      eventsRes,
      internshipsRes,
      messagesRes,
      mediaRes,
      logsRes,
    ] = await Promise.all([
      db.query<{ publish_status: string; count: string }>(
        'SELECT publish_status, COUNT(*)::text AS count FROM projects GROUP BY publish_status'
      ),
      db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM skills'),
      db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM achievements'),
      db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM certifications'),
      db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM events'),
      db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM internships'),
      db.query<{ status: string; count: string }>(
        'SELECT status, COUNT(*)::text AS count FROM contact_messages GROUP BY status'
      ),
      db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM media_assets'),
      db.query(
        `SELECT l.*, u.username AS admin_username
         FROM admin_activity_logs l
         LEFT JOIN admin_users u ON u.id = l.admin_id
         ORDER BY l.created_at DESC
         LIMIT 25`
      ),
    ]);

    const projectStats = { published: 0, draft: 0, archived: 0, total: 0 };
    for (const row of projectsRes.rows) {
      const c = Number(row.count);
      if (row.publish_status === 'published') projectStats.published = c;
      if (row.publish_status === 'draft') projectStats.draft = c;
      if (row.publish_status === 'archived') projectStats.archived = c;
      projectStats.total += c;
    }

    const messageStats = { unread: 0, read: 0, archived: 0, total: 0 };
    for (const row of messagesRes.rows) {
      const c = Number(row.count);
      if (row.status === 'unread') messageStats.unread = c;
      if (row.status === 'read') messageStats.read = c;
      if (row.status === 'archived') messageStats.archived = c;
      messageStats.total += c;
    }

    res.json({
      counts: {
        projects: projectStats,
        skills: Number(skillsRes.rows[0]?.count || 0),
        achievements: Number(achievementsRes.rows[0]?.count || 0),
        certifications: Number(certificationsRes.rows[0]?.count || 0),
        events: Number(eventsRes.rows[0]?.count || 0),
        internships: Number(internshipsRes.rows[0]?.count || 0),
        messages: messageStats,
        mediaAssets: Number(mediaRes.rows[0]?.count || 0),
      },
      recentLogs: logsRes.rows,
    });
  })
);

router.get(
  '/logs',
  asyncHandler(async (_req, res) => {
    const logsRes = await db.query(
      `SELECT l.*, u.username AS admin_username
       FROM admin_activity_logs l
       LEFT JOIN admin_users u ON u.id = l.admin_id
       ORDER BY l.created_at DESC
       LIMIT 100`
    );
    res.json({ logs: logsRes.rows });
  })
);

// ==================================================
// 2. PROFILE & SOCIAL LINKS
// ==================================================
router.get(
  '/profile',
  asyncHandler(async (_req, res) => {
    const [profileRes, socialRes] = await Promise.all([
      db.query('SELECT * FROM profiles ORDER BY id ASC LIMIT 1'),
      db.query('SELECT * FROM social_links ORDER BY display_order ASC, id ASC'),
    ]);
    res.json({
      profile: profileRes.rows[0] || null,
      socialLinks: socialRes.rows,
    });
  })
);

const profileSchema = z.object({
  full_name: z.string().trim().min(1).max(150),
  short_name: z.string().trim().min(1).max(80),
  brand_name: z.string().trim().min(1).max(80),
  institution: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 255)),
  department: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 150)),
  academic_status: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 80)),
  leadership_position: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 120)),
  headline: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 500)),
  hero_title: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 500)),
  hero_subtitle: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 500)),
  hero_intro: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 2000)),
  hero_bio: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 4000)),
  about_journey: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 5000)),
  about_interests: z.array(z.string()).default([]),
  about_philosophy: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 4000)),
  about_goals: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 4000)),
  currently_learning: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 2000)),
  profile_image_url: z.string().nullable().optional(),
  resume_url: z.string().nullable().optional(),
  email: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 255)),
  phone: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 60)),
  location: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 255)),
  availability_status: z.string().nullable().optional().transform((v) => (v ?? '').trim().slice(0, 120)),
});

const profileMediaSchema = z.object({
  profile_image_url: z.string().nullable().optional(),
  resume_url: z.string().nullable().optional(),
});

router.patch(
  '/profile/media',
  asyncHandler(async (req, res) => {
    const data = profileMediaSchema.parse(req.body);
    const existing = await db.query<{
      id: number;
      profile_image_url: string | null;
      resume_url: string | null;
    }>('SELECT id, profile_image_url, resume_url FROM profiles ORDER BY id ASC LIMIT 1');

    if (existing.rows.length === 0) {
      throw new AppError('Profile record not found.', 404);
    }

    const row = existing.rows[0];
    const nextPhoto =
      data.profile_image_url !== undefined
        ? data.profile_image_url
          ? sanitizeUrl(data.profile_image_url) || null
          : null
        : row.profile_image_url;

    const nextResume =
      data.resume_url !== undefined
        ? data.resume_url
          ? sanitizeUrl(data.resume_url) || null
          : null
        : row.resume_url;

    const updated = await db.query(
      `UPDATE profiles
       SET profile_image_url = $1, resume_url = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [nextPhoto, nextResume, row.id]
    );

    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'PROFILE_MEDIA_UPDATED',
      entityType: 'profiles',
      entityId: row.id,
      details: {
        has_photo: Boolean(nextPhoto),
        has_resume: Boolean(nextResume),
      },
      ipAddress: req.ip,
    });

    res.json({ profile: updated.rows[0] });
  })
);

router.put(
  '/profile',
  asyncHandler(async (req, res) => {
    const data = profileSchema.parse(req.body);
    const existing = await db.query<{ id: number }>(
      'SELECT id FROM profiles ORDER BY id ASC LIMIT 1'
    );

    const profileImageUrl = data.profile_image_url
      ? sanitizeUrl(data.profile_image_url) || null
      : null;
    const resumeUrl = data.resume_url ? sanitizeUrl(data.resume_url) || null : null;

    let result;
    if (existing.rows.length === 0) {
      result = await db.query(
        `INSERT INTO profiles (
          full_name, short_name, brand_name, institution, department,
          academic_status, leadership_position, headline, hero_title, hero_subtitle,
          hero_intro, hero_bio, about_journey, about_interests, about_philosophy,
          about_goals, currently_learning, profile_image_url, resume_url,
          email, phone, location, availability_status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20,$21,$22,$23)
        RETURNING *`,
        [
          sanitizePlainText(data.full_name, 150),
          sanitizePlainText(data.short_name, 80),
          sanitizePlainText(data.brand_name, 80),
          sanitizePlainText(data.institution, 255),
          sanitizePlainText(data.department, 150),
          sanitizePlainText(data.academic_status, 80),
          sanitizePlainText(data.leadership_position, 120),
          sanitizePlainText(data.headline, 500),
          sanitizePlainText(data.hero_title, 500),
          sanitizePlainText(data.hero_subtitle, 500),
          sanitizePlainText(data.hero_intro, 2000),
          sanitizePlainText(data.hero_bio, 4000),
          sanitizePlainText(data.about_journey, 5000),
          JSON.stringify(sanitizeStringArray(data.about_interests, 30)),
          sanitizePlainText(data.about_philosophy, 4000),
          sanitizePlainText(data.about_goals, 4000),
          sanitizePlainText(data.currently_learning, 2000),
          profileImageUrl,
          resumeUrl,
          sanitizePlainText(data.email, 255),
          sanitizePlainText(data.phone, 60),
          sanitizePlainText(data.location, 255),
          sanitizePlainText(data.availability_status, 120),
        ]
      );
    } else {
      result = await db.query(
        `UPDATE profiles SET
          full_name=$1, short_name=$2, brand_name=$3, institution=$4, department=$5,
          academic_status=$6, leadership_position=$7, headline=$8, hero_title=$9,
          hero_subtitle=$10, hero_intro=$11, hero_bio=$12, about_journey=$13,
          about_interests=$14::jsonb, about_philosophy=$15, about_goals=$16,
          currently_learning=$17, profile_image_url=$18, resume_url=$19,
          email=$20, phone=$21, location=$22, availability_status=$23, updated_at=NOW()
        WHERE id=$24
        RETURNING *`,
        [
          sanitizePlainText(data.full_name, 150),
          sanitizePlainText(data.short_name, 80),
          sanitizePlainText(data.brand_name, 80),
          sanitizePlainText(data.institution, 255),
          sanitizePlainText(data.department, 150),
          sanitizePlainText(data.academic_status, 80),
          sanitizePlainText(data.leadership_position, 120),
          sanitizePlainText(data.headline, 500),
          sanitizePlainText(data.hero_title, 500),
          sanitizePlainText(data.hero_subtitle, 500),
          sanitizePlainText(data.hero_intro, 2000),
          sanitizePlainText(data.hero_bio, 4000),
          sanitizePlainText(data.about_journey, 5000),
          JSON.stringify(sanitizeStringArray(data.about_interests, 30)),
          sanitizePlainText(data.about_philosophy, 4000),
          sanitizePlainText(data.about_goals, 4000),
          sanitizePlainText(data.currently_learning, 2000),
          profileImageUrl,
          resumeUrl,
          sanitizePlainText(data.email, 255),
          sanitizePlainText(data.phone, 60),
          sanitizePlainText(data.location, 255),
          sanitizePlainText(data.availability_status, 120),
          existing.rows[0].id,
        ]
      );
    }

    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'PROFILE_UPDATED',
      entityType: 'profiles',
      entityId: (result.rows[0] as { id: number }).id,
      ipAddress: req.ip,
    });

    res.json({ profile: result.rows[0] });
  })
);

const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  url: z.string().trim().min(1).max(500),
  icon_name: z.string().trim().max(80).default(''),
  display_order: z.number().int().default(0),
  is_visible: z.boolean().default(true),
});

router.get(
  '/social-links',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM social_links ORDER BY display_order ASC, id ASC'
    );
    res.json({ socialLinks: r.rows });
  })
);

router.post(
  '/social-links',
  asyncHandler(async (req, res) => {
    const data = socialLinkSchema.parse(req.body);
    const cleanUrl = sanitizeUrl(data.url);
    if (!cleanUrl) throw new AppError('Please provide a valid http/https/mailto URL.', 400);

    const r = await db.query<{ id: number }>(
      `INSERT INTO social_links (platform, label, url, icon_name, display_order, is_visible)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        sanitizePlainText(data.platform, 80),
        sanitizePlainText(data.label, 120),
        cleanUrl,
        sanitizePlainText(data.icon_name, 80),
        data.display_order,
        data.is_visible,
      ]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'CREATE',
      entityType: 'social_links',
      entityId: r.rows[0].id,
      ipAddress: req.ip,
    });
    res.status(201).json({ socialLink: r.rows[0] });
  })
);

router.put(
  '/social-links/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const data = socialLinkSchema.parse(req.body);
    const cleanUrl = sanitizeUrl(data.url);
    if (!cleanUrl) throw new AppError('Please provide a valid http/https/mailto URL.', 400);

    const r = await db.query(
      `UPDATE social_links SET platform=$1, label=$2, url=$3, icon_name=$4, display_order=$5, is_visible=$6, updated_at=NOW()
       WHERE id=$7 RETURNING *`,
      [
        sanitizePlainText(data.platform, 80),
        sanitizePlainText(data.label, 120),
        cleanUrl,
        sanitizePlainText(data.icon_name, 80),
        data.display_order,
        data.is_visible,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Social link not found.', 404);
    res.json({ socialLink: r.rows[0] });
  })
);

router.delete(
  '/social-links/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM social_links WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Social link not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 3. WEBSITE SETTINGS
// ==================================================
router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const r = await db.query('SELECT * FROM website_settings ORDER BY id ASC LIMIT 1');
    res.json({ settings: r.rows[0] || null });
  })
);

const settingsSchema = z.object({
  site_name: z.string().trim().min(1).max(120),
  site_title: z.string().trim().min(1).max(220),
  meta_description: z.string().trim().max(1000).default(''),
  og_image_url: z.string().optional().default(''),
  favicon_url: z.string().optional().default(''),
  default_theme: z.enum(['dark', 'light']).default('dark'),
  allow_theme_toggle: z.boolean().default(true),
  accent_color: z.string().trim().max(30).default('electric-blue'),
  hero_cta_primary: z.string().trim().max(80).default('Explore My Projects'),
  hero_cta_secondary: z.string().trim().max(80).default('Know My Journey'),
  nav_items: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(50),
        label: z.string().trim().min(1).max(50),
        visible: z.boolean(),
      })
    )
    .default([]),
  footer_text: z.string().trim().max(255).default(''),
  footer_tagline: z.string().trim().max(255).default(''),
  show_resume_button: z.boolean().default(true),
  maintenance_mode: z.boolean().default(false),
});

router.put(
  '/settings',
  asyncHandler(async (req, res) => {
    const data = settingsSchema.parse(req.body);
    const existing = await db.query<{ id: number }>(
      'SELECT id FROM website_settings ORDER BY id ASC LIMIT 1'
    );
    if (existing.rows.length === 0) {
      throw new AppError('Website settings row missing.', 404);
    }
    const r = await db.query(
      `UPDATE website_settings SET
        site_name=$1, site_title=$2, meta_description=$3, og_image_url=$4,
        favicon_url=$5, default_theme=$6, allow_theme_toggle=$7, accent_color=$8,
        hero_cta_primary=$9, hero_cta_secondary=$10, nav_items=$11::jsonb,
        footer_text=$12, footer_tagline=$13, show_resume_button=$14,
        maintenance_mode=$15, updated_at=NOW()
       WHERE id=$16 RETURNING *`,
      [
        sanitizePlainText(data.site_name, 120),
        sanitizePlainText(data.site_title, 220),
        sanitizePlainText(data.meta_description, 1000),
        sanitizeUrl(data.og_image_url),
        sanitizeUrl(data.favicon_url),
        data.default_theme,
        data.allow_theme_toggle,
        sanitizePlainText(data.accent_color, 30),
        sanitizePlainText(data.hero_cta_primary, 80),
        sanitizePlainText(data.hero_cta_secondary, 80),
        JSON.stringify(data.nav_items),
        sanitizePlainText(data.footer_text, 255),
        sanitizePlainText(data.footer_tagline, 255),
        data.show_resume_button,
        data.maintenance_mode,
        existing.rows[0].id,
      ]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'SETTINGS_UPDATED',
      entityType: 'website_settings',
      entityId: existing.rows[0].id,
      ipAddress: req.ip,
    });
    res.json({ settings: r.rows[0] });
  })
);

// ==================================================
// 4. PROJECTS + SCREENSHOTS
// ==================================================
const projectSchema = z.object({
  slug: z.string().trim().max(180).optional(),
  title: z.string().trim().min(1).max(200),
  tagline: z.string().trim().max(255).default(''),
  category: z.string().trim().min(1).max(150),
  organization: z.string().trim().max(255).default(''),
  role: z.string().trim().max(150).default(''),
  status: z.string().trim().max(150).default('In Progress'),
  expected_launch: z.string().trim().max(120).default(''),
  description: z.string().trim().min(1).max(10000),
  problem_statement: z.string().trim().max(5000).default(''),
  vision: z.string().trim().max(5000).default(''),
  objectives: z.array(z.string()).default([]),
  architecture: z.string().trim().max(5000).default(''),
  future_scope: z.string().trim().max(5000).default(''),
  features: z.array(z.string()).default([]),
  tech_stack: z.array(z.string()).default([]),
  github_url: z.string().optional().default(''),
  live_demo_url: z.string().optional().default(''),
  docs_url: z.string().optional().default(''),
  video_url: z.string().optional().default(''),
  cover_image_url: z.string().optional().default(''),
  is_featured: z.boolean().default(false),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/projects',
  asyncHandler(async (_req, res) => {
    const [projectsRes, imagesRes] = await Promise.all([
      db.query('SELECT * FROM projects ORDER BY display_order ASC, id ASC'),
      db.query('SELECT * FROM project_images ORDER BY display_order ASC, id ASC'),
    ]);
    const map = new Map<number, unknown[]>();
    for (const img of imagesRes.rows as Array<{ project_id: number }>) {
      const list = map.get(img.project_id) || [];
      list.push(img);
      map.set(img.project_id, list);
    }
    res.json({
      projects: (projectsRes.rows as Array<{ id: number }>).map((p) => ({
        ...p,
        images: map.get(p.id) || [],
      })),
    });
  })
);

router.post(
  '/projects',
  asyncHandler(async (req, res) => {
    const data = projectSchema.parse(req.body);
    let baseSlug = slugify(data.slug || data.title) || `project-${Date.now()}`;
    const dupCheck = await db.query('SELECT id FROM projects WHERE slug = $1', [baseSlug]);
    if (dupCheck.rows.length > 0) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const r = await db.query<{ id: number }>(
      `INSERT INTO projects (
        slug, title, tagline, category, organization, role, status, expected_launch,
        description, problem_statement, vision, objectives, architecture, future_scope,
        features, tech_stack, github_url, live_demo_url, docs_url, video_url,
        cover_image_url, is_featured, display_order, publish_status
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,
        $15::jsonb,$16::jsonb,$17,$18,$19,$20,$21,$22,$23,$24
      ) RETURNING *`,
      [
        baseSlug,
        sanitizePlainText(data.title, 200),
        sanitizePlainText(data.tagline, 255),
        sanitizePlainText(data.category, 150),
        sanitizePlainText(data.organization, 255),
        sanitizePlainText(data.role, 150),
        sanitizePlainText(data.status, 150),
        sanitizePlainText(data.expected_launch, 120),
        sanitizePlainText(data.description, 10000),
        sanitizePlainText(data.problem_statement, 5000),
        sanitizePlainText(data.vision, 5000),
        JSON.stringify(sanitizeStringArray(data.objectives)),
        sanitizePlainText(data.architecture, 5000),
        sanitizePlainText(data.future_scope, 5000),
        JSON.stringify(sanitizeStringArray(data.features)),
        JSON.stringify(sanitizeStringArray(data.tech_stack)),
        sanitizeUrl(data.github_url),
        sanitizeUrl(data.live_demo_url),
        sanitizeUrl(data.docs_url),
        sanitizeUrl(data.video_url),
        sanitizeUrl(data.cover_image_url),
        data.is_featured,
        data.display_order,
        data.publish_status,
      ]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'CREATE',
      entityType: 'projects',
      entityId: r.rows[0].id,
      details: { title: data.title },
      ipAddress: req.ip,
    });
    res.status(201).json({ project: { ...r.rows[0], images: [] } });
  })
);

router.put(
  '/projects/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const data = projectSchema.parse(req.body);
    const slug = slugify(data.slug || data.title);
    if (!slug) throw new AppError('Invalid project slug or title.', 400);

    const r = await db.query(
      `UPDATE projects SET
        slug=$1, title=$2, tagline=$3, category=$4, organization=$5, role=$6,
        status=$7, expected_launch=$8, description=$9, problem_statement=$10,
        vision=$11, objectives=$12::jsonb, architecture=$13, future_scope=$14,
        features=$15::jsonb, tech_stack=$16::jsonb, github_url=$17, live_demo_url=$18,
        docs_url=$19, video_url=$20, cover_image_url=$21, is_featured=$22,
        display_order=$23, publish_status=$24, updated_at=NOW()
      WHERE id=$25 RETURNING *`,
      [
        slug,
        sanitizePlainText(data.title, 200),
        sanitizePlainText(data.tagline, 255),
        sanitizePlainText(data.category, 150),
        sanitizePlainText(data.organization, 255),
        sanitizePlainText(data.role, 150),
        sanitizePlainText(data.status, 150),
        sanitizePlainText(data.expected_launch, 120),
        sanitizePlainText(data.description, 10000),
        sanitizePlainText(data.problem_statement, 5000),
        sanitizePlainText(data.vision, 5000),
        JSON.stringify(sanitizeStringArray(data.objectives)),
        sanitizePlainText(data.architecture, 5000),
        sanitizePlainText(data.future_scope, 5000),
        JSON.stringify(sanitizeStringArray(data.features)),
        JSON.stringify(sanitizeStringArray(data.tech_stack)),
        sanitizeUrl(data.github_url),
        sanitizeUrl(data.live_demo_url),
        sanitizeUrl(data.docs_url),
        sanitizeUrl(data.video_url),
        sanitizeUrl(data.cover_image_url),
        data.is_featured,
        data.display_order,
        data.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Project not found.', 404);
    const imgs = await db.query(
      'SELECT * FROM project_images WHERE project_id=$1 ORDER BY display_order ASC, id ASC',
      [id]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'UPDATE',
      entityType: 'projects',
      entityId: id,
      details: { title: data.title, publish_status: data.publish_status },
      ipAddress: req.ip,
    });
    res.json({ project: { ...r.rows[0], images: imgs.rows } });
  })
);

router.patch(
  '/projects/:id/status',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const { publish_status } = z.object({ publish_status: publishStatusEnum }).parse(req.body);
    const r = await db.query(
      'UPDATE projects SET publish_status=$1, updated_at=NOW() WHERE id=$2 RETURNING *',
      [publish_status, id]
    );
    if (r.rows.length === 0) throw new AppError('Project not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'STATUS_CHANGE',
      entityType: 'projects',
      entityId: id,
      details: { publish_status },
      ipAddress: req.ip,
    });
    res.json({ project: r.rows[0] });
  })
);

router.delete(
  '/projects/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM projects WHERE id=$1 RETURNING id, title', [id]);
    if (r.rows.length === 0) throw new AppError('Project not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'DELETE',
      entityType: 'projects',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ deleted: true });
  })
);

router.post(
  '/projects/:id/images',
  asyncHandler(async (req, res) => {
    const projectId = parseId(req.params.id);
    const body = z
      .object({
        image_url: z.string().min(1),
        caption: z.string().max(255).default(''),
        display_order: z.number().int().default(0),
      })
      .parse(req.body);

    const url = sanitizeUrl(body.image_url);
    if (!url) throw new AppError('Invalid image URL.', 400);

    const r = await db.query(
      `INSERT INTO project_images (project_id, image_url, caption, display_order)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [projectId, url, sanitizePlainText(body.caption, 255), body.display_order]
    );
    res.status(201).json({ image: r.rows[0] });
  })
);

router.delete(
  '/projects/:id/images/:imageId',
  asyncHandler(async (req, res) => {
    const projectId = parseId(req.params.id);
    const imageId = parseId(req.params.imageId);
    const r = await db.query(
      'DELETE FROM project_images WHERE id=$1 AND project_id=$2 RETURNING id',
      [imageId, projectId]
    );
    if (r.rows.length === 0) throw new AppError('Project image not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 5. ACHIEVEMENTS
// ==================================================
const achievementSchema = z.object({
  title: z.string().trim().min(1).max(220),
  subtitle: z.string().trim().max(255).default(''),
  category: z.string().trim().max(120).default('Award'),
  organization: z.string().trim().max(255).default(''),
  location: z.string().trim().max(255).default(''),
  recognition: z.string().trim().max(255).default(''),
  innovation: z.string().trim().max(1000).default(''),
  course_name: z.string().trim().max(255).default(''),
  completion_date: z.string().trim().max(100).default(''),
  certificate_code: z.string().trim().max(120).default(''),
  description: z.string().trim().max(5000).default(''),
  certificate_url: z.string().optional().default(''),
  verification_url: z.string().optional().default(''),
  is_featured: z.boolean().default(false),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/achievements',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM achievements ORDER BY is_featured DESC, display_order ASC, id ASC'
    );
    res.json({ achievements: r.rows });
  })
);

router.post(
  '/achievements',
  asyncHandler(async (req, res) => {
    const d = achievementSchema.parse(req.body);
    const r = await db.query<{ id: number }>(
      `INSERT INTO achievements (
        title, subtitle, category, organization, location, recognition,
        innovation, course_name, completion_date, certificate_code,
        description, certificate_url, verification_url, is_featured,
        display_order, publish_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *`,
      [
        sanitizePlainText(d.title, 220),
        sanitizePlainText(d.subtitle, 255),
        sanitizePlainText(d.category, 120),
        sanitizePlainText(d.organization, 255),
        sanitizePlainText(d.location, 255),
        sanitizePlainText(d.recognition, 255),
        sanitizePlainText(d.innovation, 1000),
        sanitizePlainText(d.course_name, 255),
        sanitizePlainText(d.completion_date, 100),
        sanitizePlainText(d.certificate_code, 120),
        sanitizePlainText(d.description, 5000),
        sanitizeUrl(d.certificate_url),
        sanitizeUrl(d.verification_url),
        d.is_featured,
        d.display_order,
        d.publish_status,
      ]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'CREATE',
      entityType: 'achievements',
      entityId: r.rows[0].id,
      details: { title: d.title },
      ipAddress: req.ip,
    });
    res.status(201).json({ achievement: r.rows[0] });
  })
);

router.put(
  '/achievements/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = achievementSchema.parse(req.body);
    const r = await db.query(
      `UPDATE achievements SET
        title=$1, subtitle=$2, category=$3, organization=$4, location=$5,
        recognition=$6, innovation=$7, course_name=$8, completion_date=$9,
        certificate_code=$10, description=$11, certificate_url=$12,
        verification_url=$13, is_featured=$14, display_order=$15,
        publish_status=$16, updated_at=NOW()
      WHERE id=$17 RETURNING *`,
      [
        sanitizePlainText(d.title, 220),
        sanitizePlainText(d.subtitle, 255),
        sanitizePlainText(d.category, 120),
        sanitizePlainText(d.organization, 255),
        sanitizePlainText(d.location, 255),
        sanitizePlainText(d.recognition, 255),
        sanitizePlainText(d.innovation, 1000),
        sanitizePlainText(d.course_name, 255),
        sanitizePlainText(d.completion_date, 100),
        sanitizePlainText(d.certificate_code, 120),
        sanitizePlainText(d.description, 5000),
        sanitizeUrl(d.certificate_url),
        sanitizeUrl(d.verification_url),
        d.is_featured,
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Achievement not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'UPDATE',
      entityType: 'achievements',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ achievement: r.rows[0] });
  })
);

router.delete(
  '/achievements/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM achievements WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Achievement not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'DELETE',
      entityType: 'achievements',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ deleted: true });
  })
);

// ==================================================
// 6. CERTIFICATIONS
// ==================================================
const certificationSchema = z.object({
  title: z.string().trim().min(1).max(220),
  issuing_organization: z.string().trim().max(255).default(''),
  issue_date: z.string().trim().max(100).default(''),
  credential_id: z.string().trim().max(120).default(''),
  verification_url: z.string().optional().default(''),
  category: z.string().trim().max(120).default('Technical'),
  file_url: z.string().optional().default(''),
  file_type: z.enum(['pdf', 'image', 'other']).default('image'),
  description: z.string().trim().max(4000).default(''),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/certifications',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM certifications ORDER BY display_order ASC, id DESC'
    );
    res.json({ certifications: r.rows });
  })
);

router.post(
  '/certifications',
  asyncHandler(async (req, res) => {
    const d = certificationSchema.parse(req.body);
    const r = await db.query<{ id: number }>(
      `INSERT INTO certifications (
        title, issuing_organization, issue_date, credential_id,
        verification_url, category, file_url, file_type, description,
        display_order, publish_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        sanitizePlainText(d.title, 220),
        sanitizePlainText(d.issuing_organization, 255),
        sanitizePlainText(d.issue_date, 100),
        sanitizePlainText(d.credential_id, 120),
        sanitizeUrl(d.verification_url),
        sanitizePlainText(d.category, 120),
        sanitizeUrl(d.file_url),
        d.file_type,
        sanitizePlainText(d.description, 4000),
        d.display_order,
        d.publish_status,
      ]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'CREATE',
      entityType: 'certifications',
      entityId: r.rows[0].id,
      ipAddress: req.ip,
    });
    res.status(201).json({ certification: r.rows[0] });
  })
);

router.put(
  '/certifications/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = certificationSchema.parse(req.body);
    const r = await db.query(
      `UPDATE certifications SET
        title=$1, issuing_organization=$2, issue_date=$3, credential_id=$4,
        verification_url=$5, category=$6, file_url=$7, file_type=$8,
        description=$9, display_order=$10, publish_status=$11, updated_at=NOW()
      WHERE id=$12 RETURNING *`,
      [
        sanitizePlainText(d.title, 220),
        sanitizePlainText(d.issuing_organization, 255),
        sanitizePlainText(d.issue_date, 100),
        sanitizePlainText(d.credential_id, 120),
        sanitizeUrl(d.verification_url),
        sanitizePlainText(d.category, 120),
        sanitizeUrl(d.file_url),
        d.file_type,
        sanitizePlainText(d.description, 4000),
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Certification not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'UPDATE',
      entityType: 'certifications',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ certification: r.rows[0] });
  })
);

router.delete(
  '/certifications/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM certifications WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Certification not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'DELETE',
      entityType: 'certifications',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ deleted: true });
  })
);

// ==================================================
// 7. SKILLS
// ==================================================
const skillSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(120),
  proficiency: z.enum([
    'Beginner',
    'Intermediate',
    'Advanced',
    'Currently Learning',
  ]),
  description: z.string().trim().max(1000).default(''),
  icon_name: z.string().trim().max(80).default(''),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/skills',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM skills ORDER BY display_order ASC, id ASC'
    );
    res.json({ skills: r.rows });
  })
);

router.post(
  '/skills',
  asyncHandler(async (req, res) => {
    const d = skillSchema.parse(req.body);
    const r = await db.query<{ id: number }>(
      `INSERT INTO skills (name, category, proficiency, description, icon_name, display_order, publish_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [
        sanitizePlainText(d.name, 120),
        sanitizePlainText(d.category, 120),
        d.proficiency,
        sanitizePlainText(d.description, 1000),
        sanitizePlainText(d.icon_name, 80),
        d.display_order,
        d.publish_status,
      ]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'CREATE',
      entityType: 'skills',
      entityId: r.rows[0].id,
      ipAddress: req.ip,
    });
    res.status(201).json({ skill: r.rows[0] });
  })
);

router.put(
  '/skills/reorder',
  asyncHandler(async (req, res) => {
    const { items } = z
      .object({
        items: z.array(
          z.object({ id: z.number().int().positive(), display_order: z.number().int() })
        ),
      })
      .parse(req.body);

    for (const item of items) {
      await db.query(
        'UPDATE skills SET display_order=$1, updated_at=NOW() WHERE id=$2',
        [item.display_order, item.id]
      );
    }
    res.json({ updated: true });
  })
);

router.put(
  '/skills/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = skillSchema.parse(req.body);
    const r = await db.query(
      `UPDATE skills SET name=$1, category=$2, proficiency=$3, description=$4, icon_name=$5,
        display_order=$6, publish_status=$7, updated_at=NOW() WHERE id=$8 RETURNING *`,
      [
        sanitizePlainText(d.name, 120),
        sanitizePlainText(d.category, 120),
        d.proficiency,
        sanitizePlainText(d.description, 1000),
        sanitizePlainText(d.icon_name, 80),
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Skill not found.', 404);
    res.json({ skill: r.rows[0] });
  })
);

router.delete(
  '/skills/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM skills WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Skill not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 8. EVENTS & HACKATHONS
// ==================================================
const eventSchema = z.object({
  title: z.string().trim().min(1).max(220),
  event_type: z
    .enum(['hackathon', 'expo', 'exhibition', 'workshop', 'other'])
    .default('expo'),
  role: z.string().trim().max(180).default(''),
  year: z.string().trim().max(40).default(''),
  event_date: z.string().trim().max(100).default(''),
  location: z.string().trim().max(255).default(''),
  project_name: z.string().trim().max(220).default(''),
  description: z.string().trim().max(6000).default(''),
  highlights: z.array(z.string()).default([]),
  showcase_items: z.array(z.string()).default([]),
  cover_image_url: z.string().optional().default(''),
  gallery_images: z.array(z.string()).default([]),
  video_url: z.string().optional().default(''),
  certificate_url: z.string().optional().default(''),
  participation_details: z.string().trim().max(4000).default(''),
  is_featured: z.boolean().default(false),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/events',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM events ORDER BY is_featured DESC, display_order ASC, id ASC'
    );
    res.json({ events: r.rows });
  })
);

router.post(
  '/events',
  asyncHandler(async (req, res) => {
    const d = eventSchema.parse(req.body);
    const gallery = d.gallery_images.map((u) => sanitizeUrl(u)).filter(Boolean);
    const r = await db.query<{ id: number }>(
      `INSERT INTO events (
        title, event_type, role, year, event_date, location, project_name,
        description, highlights, showcase_items, cover_image_url, gallery_images,
        video_url, certificate_url, participation_details, is_featured,
        display_order, publish_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12::jsonb,$13,$14,$15,$16,$17,$18)
      RETURNING *`,
      [
        sanitizePlainText(d.title, 220),
        d.event_type,
        sanitizePlainText(d.role, 180),
        sanitizePlainText(d.year, 40),
        sanitizePlainText(d.event_date, 100),
        sanitizePlainText(d.location, 255),
        sanitizePlainText(d.project_name, 220),
        sanitizePlainText(d.description, 6000),
        JSON.stringify(sanitizeStringArray(d.highlights)),
        JSON.stringify(sanitizeStringArray(d.showcase_items)),
        sanitizeUrl(d.cover_image_url),
        JSON.stringify(gallery),
        sanitizeUrl(d.video_url),
        sanitizeUrl(d.certificate_url),
        sanitizePlainText(d.participation_details, 4000),
        d.is_featured,
        d.display_order,
        d.publish_status,
      ]
    );
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'CREATE',
      entityType: 'events',
      entityId: r.rows[0].id,
      ipAddress: req.ip,
    });
    res.status(201).json({ event: r.rows[0] });
  })
);

router.put(
  '/events/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = eventSchema.parse(req.body);
    const gallery = d.gallery_images.map((u) => sanitizeUrl(u)).filter(Boolean);
    const r = await db.query(
      `UPDATE events SET
        title=$1, event_type=$2, role=$3, year=$4, event_date=$5, location=$6,
        project_name=$7, description=$8, highlights=$9::jsonb, showcase_items=$10::jsonb,
        cover_image_url=$11, gallery_images=$12::jsonb, video_url=$13,
        certificate_url=$14, participation_details=$15, is_featured=$16,
        display_order=$17, publish_status=$18, updated_at=NOW()
      WHERE id=$19 RETURNING *`,
      [
        sanitizePlainText(d.title, 220),
        d.event_type,
        sanitizePlainText(d.role, 180),
        sanitizePlainText(d.year, 40),
        sanitizePlainText(d.event_date, 100),
        sanitizePlainText(d.location, 255),
        sanitizePlainText(d.project_name, 220),
        sanitizePlainText(d.description, 6000),
        JSON.stringify(sanitizeStringArray(d.highlights)),
        JSON.stringify(sanitizeStringArray(d.showcase_items)),
        sanitizeUrl(d.cover_image_url),
        JSON.stringify(gallery),
        sanitizeUrl(d.video_url),
        sanitizeUrl(d.certificate_url),
        sanitizePlainText(d.participation_details, 4000),
        d.is_featured,
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Event not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'UPDATE',
      entityType: 'events',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ event: r.rows[0] });
  })
);

router.delete(
  '/events/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM events WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Event not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'DELETE',
      entityType: 'events',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ deleted: true });
  })
);

// ==================================================
// 9. INTERNSHIPS
// ==================================================
const internshipSchema = z.object({
  organization: z.string().trim().min(1).max(255),
  position: z.string().trim().min(1).max(180),
  technical_role: z.string().trim().max(180).default(''),
  title: z.string().trim().max(220).default(''),
  year: z.string().trim().max(40).default(''),
  duration: z.string().trim().max(100).default(''),
  training_structure: z.string().trim().max(180).default(''),
  description: z.string().trim().max(6000).default(''),
  technical_experience: z.array(z.string()).default([]),
  cybersecurity_exposure: z.array(z.string()).default([]),
  mentor_name: z.string().trim().max(150).default(''),
  mentor_note: z.string().trim().max(1000).default(''),
  takeaways: z.string().trim().max(3000).default(''),
  certificate_url: z.string().optional().default(''),
  photo_url: z.string().optional().default(''),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/internships',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM internships ORDER BY display_order ASC, id ASC'
    );
    res.json({ internships: r.rows });
  })
);

router.post(
  '/internships',
  asyncHandler(async (req, res) => {
    const d = internshipSchema.parse(req.body);
    const r = await db.query<{ id: number }>(
      `INSERT INTO internships (
        organization, position, technical_role, title, year, duration,
        training_structure, description, technical_experience, cybersecurity_exposure,
        mentor_name, mentor_note, takeaways, certificate_url, photo_url,
        display_order, publish_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *`,
      [
        sanitizePlainText(d.organization, 255),
        sanitizePlainText(d.position, 180),
        sanitizePlainText(d.technical_role, 180),
        sanitizePlainText(d.title, 220),
        sanitizePlainText(d.year, 40),
        sanitizePlainText(d.duration, 100),
        sanitizePlainText(d.training_structure, 180),
        sanitizePlainText(d.description, 6000),
        JSON.stringify(sanitizeStringArray(d.technical_experience)),
        JSON.stringify(sanitizeStringArray(d.cybersecurity_exposure)),
        sanitizePlainText(d.mentor_name, 150),
        sanitizePlainText(d.mentor_note, 1000),
        sanitizePlainText(d.takeaways, 3000),
        sanitizeUrl(d.certificate_url),
        sanitizeUrl(d.photo_url),
        d.display_order,
        d.publish_status,
      ]
    );
    res.status(201).json({ internship: r.rows[0] });
  })
);

router.put(
  '/internships/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = internshipSchema.parse(req.body);
    const r = await db.query(
      `UPDATE internships SET
        organization=$1, position=$2, technical_role=$3, title=$4, year=$5,
        duration=$6, training_structure=$7, description=$8,
        technical_experience=$9::jsonb, cybersecurity_exposure=$10::jsonb,
        mentor_name=$11, mentor_note=$12, takeaways=$13, certificate_url=$14,
        photo_url=$15, display_order=$16, publish_status=$17, updated_at=NOW()
      WHERE id=$18 RETURNING *`,
      [
        sanitizePlainText(d.organization, 255),
        sanitizePlainText(d.position, 180),
        sanitizePlainText(d.technical_role, 180),
        sanitizePlainText(d.title, 220),
        sanitizePlainText(d.year, 40),
        sanitizePlainText(d.duration, 100),
        sanitizePlainText(d.training_structure, 180),
        sanitizePlainText(d.description, 6000),
        JSON.stringify(sanitizeStringArray(d.technical_experience)),
        JSON.stringify(sanitizeStringArray(d.cybersecurity_exposure)),
        sanitizePlainText(d.mentor_name, 150),
        sanitizePlainText(d.mentor_note, 1000),
        sanitizePlainText(d.takeaways, 3000),
        sanitizeUrl(d.certificate_url),
        sanitizeUrl(d.photo_url),
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Internship not found.', 404);
    res.json({ internship: r.rows[0] });
  })
);

router.delete(
  '/internships/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM internships WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Internship not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 10. EXPERIENCES
// ==================================================
const experienceSchema = z.object({
  title: z.string().trim().min(1).max(200),
  organization: z.string().trim().min(1).max(255),
  role: z.string().trim().max(180).default(''),
  employment_type: z.string().trim().max(100).default('Full-time'),
  start_date: z.string().trim().max(80).default(''),
  end_date: z.string().trim().max(80).default(''),
  location: z.string().trim().max(180).default(''),
  description: z.string().trim().max(6000).default(''),
  highlights: z.array(z.string()).default([]),
  tech_stack: z.array(z.string()).default([]),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/experiences',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM experiences ORDER BY display_order ASC, id ASC'
    );
    res.json({ experiences: r.rows });
  })
);

router.post(
  '/experiences',
  asyncHandler(async (req, res) => {
    const d = experienceSchema.parse(req.body);
    const r = await db.query(
      `INSERT INTO experiences (
        title, organization, role, employment_type, start_date, end_date,
        location, description, highlights, tech_stack, display_order, publish_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12) RETURNING *`,
      [
        sanitizePlainText(d.title, 200),
        sanitizePlainText(d.organization, 255),
        sanitizePlainText(d.role, 180),
        sanitizePlainText(d.employment_type, 100),
        sanitizePlainText(d.start_date, 80),
        sanitizePlainText(d.end_date, 80),
        sanitizePlainText(d.location, 180),
        sanitizePlainText(d.description, 6000),
        JSON.stringify(sanitizeStringArray(d.highlights)),
        JSON.stringify(sanitizeStringArray(d.tech_stack)),
        d.display_order,
        d.publish_status,
      ]
    );
    res.status(201).json({ experience: r.rows[0] });
  })
);

router.put(
  '/experiences/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = experienceSchema.parse(req.body);
    const r = await db.query(
      `UPDATE experiences SET
        title=$1, organization=$2, role=$3, employment_type=$4, start_date=$5,
        end_date=$6, location=$7, description=$8, highlights=$9::jsonb,
        tech_stack=$10::jsonb, display_order=$11, publish_status=$12, updated_at=NOW()
      WHERE id=$13 RETURNING *`,
      [
        sanitizePlainText(d.title, 200),
        sanitizePlainText(d.organization, 255),
        sanitizePlainText(d.role, 180),
        sanitizePlainText(d.employment_type, 100),
        sanitizePlainText(d.start_date, 80),
        sanitizePlainText(d.end_date, 80),
        sanitizePlainText(d.location, 180),
        sanitizePlainText(d.description, 6000),
        JSON.stringify(sanitizeStringArray(d.highlights)),
        JSON.stringify(sanitizeStringArray(d.tech_stack)),
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Experience not found.', 404);
    res.json({ experience: r.rows[0] });
  })
);

router.delete(
  '/experiences/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM experiences WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Experience not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 11. LEADERSHIP ROLES
// ==================================================
const leadershipSchema = z.object({
  position: z.string().trim().min(1).max(180),
  academic_level: z.string().trim().max(120).default(''),
  department: z.string().trim().max(180).default(''),
  institution: z.string().trim().max(255).default(''),
  start_date: z.string().trim().max(80).default(''),
  end_date: z.string().trim().max(80).default('Present'),
  description: z.string().trim().max(5000).default(''),
  responsibilities: z.array(z.string()).default([]),
  photo_url: z.string().optional().default(''),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/leadership',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM leadership_roles ORDER BY display_order ASC, id ASC'
    );
    res.json({ leadershipRoles: r.rows });
  })
);

router.post(
  '/leadership',
  asyncHandler(async (req, res) => {
    const d = leadershipSchema.parse(req.body);
    const r = await db.query(
      `INSERT INTO leadership_roles (
        position, academic_level, department, institution, start_date, end_date,
        description, responsibilities, photo_url, display_order, publish_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11) RETURNING *`,
      [
        sanitizePlainText(d.position, 180),
        sanitizePlainText(d.academic_level, 120),
        sanitizePlainText(d.department, 180),
        sanitizePlainText(d.institution, 255),
        sanitizePlainText(d.start_date, 80),
        sanitizePlainText(d.end_date, 80),
        sanitizePlainText(d.description, 5000),
        JSON.stringify(sanitizeStringArray(d.responsibilities)),
        sanitizeUrl(d.photo_url),
        d.display_order,
        d.publish_status,
      ]
    );
    res.status(201).json({ leadershipRole: r.rows[0] });
  })
);

router.put(
  '/leadership/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = leadershipSchema.parse(req.body);
    const r = await db.query(
      `UPDATE leadership_roles SET
        position=$1, academic_level=$2, department=$3, institution=$4,
        start_date=$5, end_date=$6, description=$7, responsibilities=$8::jsonb,
        photo_url=$9, display_order=$10, publish_status=$11, updated_at=NOW()
      WHERE id=$12 RETURNING *`,
      [
        sanitizePlainText(d.position, 180),
        sanitizePlainText(d.academic_level, 120),
        sanitizePlainText(d.department, 180),
        sanitizePlainText(d.institution, 255),
        sanitizePlainText(d.start_date, 80),
        sanitizePlainText(d.end_date, 80),
        sanitizePlainText(d.description, 5000),
        JSON.stringify(sanitizeStringArray(d.responsibilities)),
        sanitizeUrl(d.photo_url),
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Leadership role not found.', 404);
    res.json({ leadershipRole: r.rows[0] });
  })
);

router.delete(
  '/leadership/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query(
      'DELETE FROM leadership_roles WHERE id=$1 RETURNING id',
      [id]
    );
    if (r.rows.length === 0) throw new AppError('Leadership role not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 12. EDUCATION
// ==================================================
const educationSchema = z.object({
  institution: z.string().trim().min(1).max(255),
  department: z.string().trim().max(180).default(''),
  degree: z.string().trim().max(180).default(''),
  current_level: z.string().trim().max(100).default(''),
  start_year: z.string().trim().max(40).default(''),
  end_year: z.string().trim().max(40).default(''),
  description: z.string().trim().max(5000).default(''),
  courses: z.array(z.string()).default([]),
  milestones: z.array(z.string()).default([]),
  certificate_url: z.string().optional().default(''),
  display_order: z.number().int().default(0),
  publish_status: publishStatusEnum.default('published'),
});

router.get(
  '/education',
  asyncHandler(async (_req, res) => {
    const r = await db.query(
      'SELECT * FROM education ORDER BY display_order ASC, id ASC'
    );
    res.json({ education: r.rows });
  })
);

router.post(
  '/education',
  asyncHandler(async (req, res) => {
    const d = educationSchema.parse(req.body);
    const r = await db.query(
      `INSERT INTO education (
        institution, department, degree, current_level, start_year, end_year,
        description, courses, milestones, certificate_url, display_order, publish_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,$12) RETURNING *`,
      [
        sanitizePlainText(d.institution, 255),
        sanitizePlainText(d.department, 180),
        sanitizePlainText(d.degree, 180),
        sanitizePlainText(d.current_level, 100),
        sanitizePlainText(d.start_year, 40),
        sanitizePlainText(d.end_year, 40),
        sanitizePlainText(d.description, 5000),
        JSON.stringify(sanitizeStringArray(d.courses)),
        JSON.stringify(sanitizeStringArray(d.milestones)),
        sanitizeUrl(d.certificate_url),
        d.display_order,
        d.publish_status,
      ]
    );
    res.status(201).json({ education: r.rows[0] });
  })
);

router.put(
  '/education/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = educationSchema.parse(req.body);
    const r = await db.query(
      `UPDATE education SET
        institution=$1, department=$2, degree=$3, current_level=$4,
        start_year=$5, end_year=$6, description=$7, courses=$8::jsonb,
        milestones=$9::jsonb, certificate_url=$10, display_order=$11,
        publish_status=$12, updated_at=NOW()
      WHERE id=$13 RETURNING *`,
      [
        sanitizePlainText(d.institution, 255),
        sanitizePlainText(d.department, 180),
        sanitizePlainText(d.degree, 180),
        sanitizePlainText(d.current_level, 100),
        sanitizePlainText(d.start_year, 40),
        sanitizePlainText(d.end_year, 40),
        sanitizePlainText(d.description, 5000),
        JSON.stringify(sanitizeStringArray(d.courses)),
        JSON.stringify(sanitizeStringArray(d.milestones)),
        sanitizeUrl(d.certificate_url),
        d.display_order,
        d.publish_status,
        id,
      ]
    );
    if (r.rows.length === 0) throw new AppError('Education entry not found.', 404);
    res.json({ education: r.rows[0] });
  })
);

router.delete(
  '/education/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query('DELETE FROM education WHERE id=$1 RETURNING id', [id]);
    if (r.rows.length === 0) throw new AppError('Education entry not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 13. CONTACT MESSAGES INBOX
// ==================================================
router.get(
  '/messages',
  asyncHandler(async (req, res) => {
    const status = sanitizePlainText(req.query.status, 20);
    const search = sanitizePlainText(req.query.search, 120).toLowerCase();

    const r = await db.query<{
      id: number;
      name: string;
      email: string;
      subject: string;
      message: string;
      status: string;
    }>('SELECT * FROM contact_messages ORDER BY created_at DESC');

    let items = r.rows;
    if (status && status !== 'all') {
      items = items.filter((m) => m.status === status);
    }
    if (search) {
      items = items.filter(
        (m) =>
          m.name.toLowerCase().includes(search) ||
          m.email.toLowerCase().includes(search) ||
          m.subject.toLowerCase().includes(search) ||
          m.message.toLowerCase().includes(search)
      );
    }
    res.json({ messages: items });
  })
);

router.patch(
  '/messages/:id/status',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const { status } = z
      .object({ status: z.enum(['unread', 'read', 'archived']) })
      .parse(req.body);
    const r = await db.query(
      'UPDATE contact_messages SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING *',
      [status, id]
    );
    if (r.rows.length === 0) throw new AppError('Message not found.', 404);
    res.json({ message: r.rows[0] });
  })
);

router.delete(
  '/messages/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const r = await db.query(
      'DELETE FROM contact_messages WHERE id=$1 RETURNING id',
      [id]
    );
    if (r.rows.length === 0) throw new AppError('Message not found.', 404);
    res.json({ deleted: true });
  })
);

// ==================================================
// 14. MEDIA LIBRARY & FILE UPLOADS
// ==================================================
router.get(
  '/media',
  asyncHandler(async (req, res) => {
    const category = sanitizePlainText(req.query.category, 60);
    const r =
      category && category !== 'all'
        ? await db.query(
            'SELECT * FROM media_assets WHERE category = $1 ORDER BY created_at DESC',
            [category]
          )
        : await db.query('SELECT * FROM media_assets ORDER BY created_at DESC');
    res.json({ media: r.rows });
  })
);

router.post(
  '/media/upload',
  uploadMiddleware.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('No file provided.', 400);
    }

    const rawCategory = sanitizePlainText(req.body.category || 'other', 60);
    const category: MediaCategory = (
      ALLOWED_MEDIA_CATEGORIES as readonly string[]
    ).includes(rawCategory)
      ? (rawCategory as MediaCategory)
      : 'other';

    const altText = sanitizePlainText(req.body.alt_text || '', 250);
    const asset = await saveUploadedFile({
      file: req.file,
      category,
      altText,
      adminId: req.session.adminUser?.id ?? null,
    });

    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'UPLOAD_MEDIA',
      entityType: 'media_assets',
      entityId: asset.id,
      details: { category, original_name: asset.original_name },
      ipAddress: req.ip,
    });

    res.status(201).json({ asset });
  })
);

router.delete(
  '/media/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const deleted = await deleteMediaAsset(id);
    if (!deleted) throw new AppError('Media asset not found.', 404);
    await logAdminActivity({
      adminId: req.session.adminUser?.id,
      action: 'DELETE_MEDIA',
      entityType: 'media_assets',
      entityId: id,
      ipAddress: req.ip,
    });
    res.json({ deleted: true });
  })
);

export default router;
