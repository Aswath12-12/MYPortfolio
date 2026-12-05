import { Router } from 'express';
import { db } from '../db/connection.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get('/robots.txt', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin/',
      'Disallow: /api/admin/',
      `Sitemap: ${origin}/sitemap.xml`,
    ].join('\n')
  );
});

router.get(
  '/sitemap.xml',
  asyncHandler(async (req, res) => {
    const origin = `${req.protocol}://${req.get('host')}`;
    const projectsRes = await db.query<{ slug: string; updated_at: string }>(
      "SELECT slug, updated_at FROM projects WHERE publish_status = 'published' ORDER BY display_order ASC"
    );

    const urls = [
      { loc: `${origin}/`, lastmod: new Date().toISOString() },
      ...projectsRes.rows.map((p) => ({
        loc: `${origin}/projects/${p.slug}`,
        lastmod: new Date(p.updated_at).toISOString(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>weekly</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  })
);

export default router;
