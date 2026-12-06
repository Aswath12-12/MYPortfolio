import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { createRateLimiter } from '../utils/rateLimit.js';

const router = Router();

const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many contact submissions from this IP. Please try again later.',
  },
});

router.get(
  '/portfolio',
  asyncHandler(async (_req, res) => {
    const [
      profileRes,
      settingsRes,
      socialRes,
      skillsRes,
      projectsRes,
      projectImagesRes,
      achievementsRes,
      certificationsRes,
      educationRes,
      experiencesRes,
      internshipsRes,
      eventsRes,
      leadershipRes,
    ] = await Promise.all([
      db.query('SELECT * FROM profiles ORDER BY id ASC LIMIT 1'),
      db.query('SELECT * FROM website_settings ORDER BY id ASC LIMIT 1'),
      db.query(
        'SELECT * FROM social_links WHERE is_visible = TRUE ORDER BY display_order ASC, id ASC'
      ),
      db.query(
        "SELECT * FROM skills WHERE publish_status = 'published' ORDER BY display_order ASC, id ASC"
      ),
      db.query(
        "SELECT * FROM projects WHERE publish_status = 'published' ORDER BY is_featured DESC, display_order ASC, id ASC"
      ),
      db.query('SELECT * FROM project_images ORDER BY display_order ASC, id ASC'),
      db.query(
        "SELECT * FROM achievements WHERE publish_status = 'published' ORDER BY is_featured DESC, display_order ASC, id ASC"
      ),
      db.query(
        "SELECT * FROM certifications WHERE publish_status = 'published' ORDER BY display_order ASC, id DESC"
      ),
      db.query(
        "SELECT * FROM education WHERE publish_status = 'published' ORDER BY display_order ASC, id ASC"
      ),
      db.query(
        "SELECT * FROM experiences WHERE publish_status = 'published' ORDER BY display_order ASC, id ASC"
      ),
      db.query(
        "SELECT * FROM internships WHERE publish_status = 'published' ORDER BY display_order ASC, id ASC"
      ),
      db.query(
        "SELECT * FROM events WHERE publish_status = 'published' ORDER BY is_featured DESC, display_order ASC, id ASC"
      ),
      db.query(
        "SELECT * FROM leadership_roles WHERE publish_status = 'published' ORDER BY display_order ASC, id ASC"
      ),
    ]);

    const imagesByProject = new Map<number, unknown[]>();
    for (const img of projectImagesRes.rows as Array<{ project_id: number }>) {
      const arr = imagesByProject.get(img.project_id) || [];
      arr.push(img);
      imagesByProject.set(img.project_id, arr);
    }

    const projects = (projectsRes.rows as Array<{ id: number }>).map((p) => ({
      ...p,
      images: imagesByProject.get(p.id) || [],
    }));

    res.json({
      profile: profileRes.rows[0] || null,
      settings: settingsRes.rows[0] || null,
      socialLinks: socialRes.rows,
      skills: skillsRes.rows,
      projects,
      achievements: achievementsRes.rows,
      certifications: certificationsRes.rows,
      education: educationRes.rows,
      experiences: experiencesRes.rows,
      internships: internshipsRes.rows,
      events: eventsRes.rows,
      leadershipRoles: leadershipRes.rows,
    });
  })
);

router.get(
  '/projects',
  asyncHandler(async (req, res) => {
    const category = sanitizePlainText(req.query.category, 120);
    const search = sanitizePlainText(req.query.search, 120).toLowerCase();
    const featured = req.query.featured === 'true';

    const projectsRes = await db.query<{
      id: number;
      title: string;
      tagline: string;
      category: string;
      description: string;
      tech_stack: string[];
      is_featured: boolean;
    }>(
      "SELECT * FROM projects WHERE publish_status = 'published' ORDER BY is_featured DESC, display_order ASC, id ASC"
    );

    const imagesRes = await db.query<{ project_id: number }>(
      'SELECT * FROM project_images ORDER BY display_order ASC, id ASC'
    );
    const imgMap = new Map<number, unknown[]>();
    for (const img of imagesRes.rows) {
      const list = imgMap.get(img.project_id) || [];
      list.push(img);
      imgMap.set(img.project_id, list);
    }

    let items = projectsRes.rows.map((p) => ({
      ...p,
      images: imgMap.get(p.id) || [],
    }));

    if (category && category.toLowerCase() !== 'all') {
      items = items.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (featured) {
      items = items.filter((p) => p.is_featured);
    }

    if (search) {
      items = items.filter((p) => {
        const tech = Array.isArray(p.tech_stack) ? p.tech_stack.join(' ') : '';
        return (
          p.title.toLowerCase().includes(search) ||
          p.tagline.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          tech.toLowerCase().includes(search)
        );
      });
    }

    res.json({ projects: items });
  })
);

router.get(
  '/projects/:slug',
  asyncHandler(async (req, res) => {
    const slug = sanitizePlainText(req.params.slug, 180);
    const projectRes = await db.query<{ id: number }>(
      "SELECT * FROM projects WHERE slug = $1 AND publish_status = 'published' LIMIT 1",
      [slug]
    );
    if (projectRes.rows.length === 0) {
      throw new AppError('Project not found.', 404);
    }
    const project = projectRes.rows[0];
    const imagesRes = await db.query(
      'SELECT * FROM project_images WHERE project_id = $1 ORDER BY display_order ASC, id ASC',
      [project.id]
    );
    res.json({ project: { ...project, images: imagesRes.rows } });
  })
);

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(150),
  email: z.string().trim().email('Please provide a valid email address').max(255),
  subject: z
    .string()
    .trim()
    .min(3, 'Subject must be at least 3 characters')
    .max(255),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(5000),
  // Honeypot anti-spam trap (must remain empty)
  website: z.string().optional().default(''),
  // Optional client render timestamp for instant-bot protection
  formLoadedAt: z.number().optional(),
});

router.post(
  '/contact',
  contactLimiter,
  asyncHandler(async (req, res) => {
    const parsed = contactSchema.parse(req.body);

    // Spam protection: honeypot check or superhuman < 1.2s form submission
    const tooFast =
      typeof parsed.formLoadedAt === 'number' &&
      Date.now() - parsed.formLoadedAt < 1200;

    if (parsed.website.trim().length > 0 || tooFast) {
      // Return neutral 201 to avoid giving feedback to automated bots,
      // while flagging/discarding spam
      res.status(201).json({
        message: 'Thank you for reaching out! Your message has been received.',
      });
      return;
    }

    const name = sanitizePlainText(parsed.name, 150);
    const email = sanitizePlainText(parsed.email, 255);
    const subject = sanitizePlainText(parsed.subject, 255);
    const message = sanitizePlainText(parsed.message, 5000);
    const ipHash = crypto
      .createHash('sha256')
      .update(req.ip || 'unknown')
      .digest('hex');
    const userAgent = sanitizePlainText(req.headers['user-agent'], 500);

    await db.query(
      `INSERT INTO contact_messages (name, email, subject, message, status, ip_hash, user_agent, is_spam)
       VALUES ($1, $2, $3, $4, 'unread', $5, $6, FALSE)`,
      [name, email, subject, message, ipHash, userAgent]
    );

    res.status(201).json({
      message: 'Message sent successfully! Aswath will review it in the dashboard.',
    });
  })
);

export default router;
