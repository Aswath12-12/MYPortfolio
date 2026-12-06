import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { AddressInfo } from 'node:net';

// Use isolated in-memory PGlite and local test storage for deterministic testing
process.env.PGLITE_MEMORY = 'true';
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = '';
process.env.SUPABASE_URL = '';
process.env.SUPABASE_SERVICE_ROLE_KEY = '';
process.env.FRONTEND_URL = 'https://aswath-dev-portfolio.vercel.app';
process.env.ADMIN_USERNAME = 'aswath';
process.env.ADMIN_EMAIL = 'admin@aswath.dev.local';
process.env.ADMIN_PASSWORD = 'TestAdminPassword#2026';

const { seedDatabase } = await import('../src/db/seed.js');
const { createApp } = await import('../src/app.js');
const { db } = await import('../src/db/connection.js');
const { default: vercelApp } = await import('../api/index.js');

let server: http.Server;
let baseUrl = '';
let sessionCookie = '';

before(async () => {
  await seedDatabase();
  const app = createApp();
  server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await db.close();
});

async function apiFetch(
  path: string,
  options: RequestInit & { cookie?: string } = {}
) {
  const headers = new Headers(options.headers || {});
  if (options.cookie) {
    headers.set('Cookie', options.cookie);
  }
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = JSON.parse(text);
  } catch {
    // plain text or XML
  }
  return { res, text, json };
}

test('GET /api/public/portfolio returns authentic seeded data with empty initial contacts', async () => {
  const { res, json } = await apiFetch('/api/public/portfolio');
  assert.equal(res.status, 200);

  const profile = json.profile as Record<string, unknown>;
  assert.equal(profile.full_name, 'PK Haris Aswath');
  assert.equal(profile.short_name, 'Aswath');
  assert.equal(profile.profile_image_url, null);
  assert.equal(profile.email, '');
  assert.equal(profile.phone, '');

  assert.equal((json.socialLinks as unknown[]).length, 0);
  assert.equal((json.projects as unknown[]).length, 7);
  assert.equal((json.skills as unknown[]).length, 30);
  assert.equal((json.achievements as unknown[]).length, 3);
  assert.equal((json.events as unknown[]).length, 2);
  assert.equal((json.internships as unknown[]).length, 1);
  assert.equal((json.leadershipRoles as unknown[]).length, 1);
  assert.equal((json.education as unknown[]).length, 1);
});

test('GET /robots.txt and /sitemap.xml return valid SEO files', async () => {
  const robots = await apiFetch('/robots.txt');
  assert.equal(robots.res.status, 200);
  assert.match(robots.text, /Disallow: \/admin\//);

  const sitemap = await apiFetch('/sitemap.xml');
  assert.equal(sitemap.res.status, 200);
  assert.match(sitemap.text, /ecoclub-management-system/);
});

test('Unauthenticated access to /api/admin/overview is rejected with 401', async () => {
  const { res } = await apiFetch('/api/admin/overview');
  assert.equal(res.status, 401);
});

test('Admin login rejects invalid password and accepts valid credentials', async () => {
  const bad = await apiFetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'aswath', password: 'WrongPassword!' }),
  });
  assert.equal(bad.res.status, 401);

  const good = await apiFetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'aswath',
      password: 'TestAdminPassword#2026',
    }),
  });
  assert.equal(good.res.status, 200);
  const setCookie = good.res.headers.get('set-cookie');
  assert.ok(setCookie, 'Expected session cookie');
  sessionCookie = setCookie.split(';')[0];
});

test('Admin CMS publishing workflow: draft -> hidden publicly -> publish -> visible publicly -> delete', async () => {
  // 1. Create draft achievement
  const created = await apiFetch('/api/admin/achievements', {
    method: 'POST',
    cookie: sessionCookie,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Test Hackathon Award 2026',
      category: 'Award',
      description: 'Testing draft and publish workflow.',
      publish_status: 'draft',
    }),
  });
  assert.equal(created.res.status, 201);
  const ach = created.json.achievement as { id: number; title: string };

  // 2. Verify draft is hidden on public endpoint
  const pubBefore = await apiFetch('/api/public/portfolio');
  const titlesBefore = (pubBefore.json.achievements as Array<{ title: string }>).map(
    (a) => a.title
  );
  assert.ok(!titlesBefore.includes('Test Hackathon Award 2026'));

  // 3. Publish achievement
  const updated = await apiFetch(`/api/admin/achievements/${ach.id}`, {
    method: 'PUT',
    cookie: sessionCookie,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Test Hackathon Award 2026',
      category: 'Award',
      description: 'Testing draft and publish workflow.',
      publish_status: 'published',
    }),
  });
  assert.equal(updated.res.status, 200);

  // 4. Verify published achievement is now live publicly
  const pubAfter = await apiFetch('/api/public/portfolio');
  const titlesAfter = (pubAfter.json.achievements as Array<{ title: string }>).map(
    (a) => a.title
  );
  assert.ok(titlesAfter.includes('Test Hackathon Award 2026'));

  // 5. Clean up
  const del = await apiFetch(`/api/admin/achievements/${ach.id}`, {
    method: 'DELETE',
    cookie: sessionCookie,
  });
  assert.equal(del.res.status, 200);
});

test('Contact form validates input, saves message, and admin can read & delete it', async () => {
  const invalid = await apiFetch('/api/public/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'Short',
    }),
  });
  assert.equal(invalid.res.status, 400);

  const valid = await apiFetch('/api/public/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Recruiter One',
      email: 'recruiter@company.test',
      subject: 'Internship Inquiry',
      message: 'We would love to discuss a backend engineering opportunity.',
      website: '',
      formLoadedAt: Date.now() - 5000,
    }),
  });
  assert.equal(valid.res.status, 201);

  const inbox = await apiFetch('/api/admin/messages', { cookie: sessionCookie });
  assert.equal(inbox.res.status, 200);
  const msgs = inbox.json.messages as Array<{ id: number; subject: string }>;
  const target = msgs.find((m) => m.subject === 'Internship Inquiry');
  assert.ok(target);

  const markRead = await apiFetch(`/api/admin/messages/${target.id}/status`, {
    method: 'PATCH',
    cookie: sessionCookie,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'read' }),
  });
  assert.equal(markRead.res.status, 200);

  const del = await apiFetch(`/api/admin/messages/${target.id}`, {
    method: 'DELETE',
    cookie: sessionCookie,
  });
  assert.equal(del.res.status, 200);
});

test('Media upload validates file types and supports PNG upload + deletion', async () => {
  // Reject disallowed file type
  const badForm = new FormData();
  badForm.append(
    'file',
    new Blob(['malicious'], { type: 'application/x-msdownload' }),
    'evil.exe'
  );
  badForm.append('category', 'other');

  const badUpload = await apiFetch('/api/admin/media/upload', {
    method: 'POST',
    cookie: sessionCookie,
    body: badForm,
  });
  assert.equal(badUpload.res.status, 400);

  // Accept valid 1x1 PNG upload
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  );
  const goodForm = new FormData();
  goodForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test.png');
  goodForm.append('category', 'profile');

  const goodUpload = await apiFetch('/api/admin/media/upload', {
    method: 'POST',
    cookie: sessionCookie,
    body: goodForm,
  });
  assert.equal(goodUpload.res.status, 201);
  const asset = goodUpload.json.asset as { id: number; public_url: string };
  assert.match(asset.public_url, /^\/uploads\/profile\//);

  // Save uploaded profile photo immediately via PATCH /api/admin/profile/media
  const setPhoto = await apiFetch('/api/admin/profile/media', {
    method: 'PATCH',
    cookie: sessionCookie,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile_image_url: asset.public_url }),
  });
  assert.equal(setPhoto.res.status, 200);
  const pubWithPhoto = await apiFetch('/api/public/portfolio');
  assert.equal(
    (pubWithPhoto.json.profile as Record<string, unknown>).profile_image_url,
    asset.public_url
  );

  // Clear profile photo back to null
  const clearPhoto = await apiFetch('/api/admin/profile/media', {
    method: 'PATCH',
    cookie: sessionCookie,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile_image_url: null }),
  });
  assert.equal(clearPhoto.res.status, 200);
  const pubCleared = await apiFetch('/api/public/portfolio');
  assert.equal(
    (pubCleared.json.profile as Record<string, unknown>).profile_image_url,
    null
  );

  const del = await apiFetch(`/api/admin/media/${asset.id}`, {
    method: 'DELETE',
    cookie: sessionCookie,
  });
  assert.equal(del.res.status, 200);
});

test('GET /health returns expected status and CORS allows configured FRONTEND_URL', async () => {
  assert.equal(typeof vercelApp, 'function');

  const { res, json } = await apiFetch('/health', {
    headers: { Origin: 'https://aswath-dev-portfolio.vercel.app' },
  });
  assert.equal(res.status, 200);
  assert.deepEqual(json, {
    success: true,
    message: 'ASWATH.DEV API is running',
  });
  assert.equal(
    res.headers.get('access-control-allow-origin'),
    'https://aswath-dev-portfolio.vercel.app'
  );
  assert.equal(res.headers.get('access-control-allow-credentials'), 'true');

  const denied = await apiFetch('/health', {
    headers: { Origin: 'https://malicious-site.example' },
  });
  assert.equal(denied.res.status, 403);
});

test('Admin logout destroys session and revokes protected access', async () => {
  const meBefore = await apiFetch('/api/admin/me', { cookie: sessionCookie });
  assert.equal(meBefore.res.status, 200);

  const logoutRes = await apiFetch('/api/admin/logout', {
    method: 'POST',
    cookie: sessionCookie,
  });
  assert.equal(logoutRes.res.status, 200);

  const meAfter = await apiFetch('/api/admin/me', { cookie: sessionCookie });
  assert.equal(meAfter.res.status, 401);
});
