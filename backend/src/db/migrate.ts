import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './connection.js';
import { env } from '../config/env.js';

export async function runMigrations(): Promise<void> {
  await db.init();

  if (!fs.existsSync(env.migrationsDir)) {
    throw new Error(`Migrations directory not found: ${env.migrationsDir}`);
  }

  // Ensure tracking table exists before scanning migrations
  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const files = fs
    .readdirSync(env.migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const appliedRes = await db.query<{ version: string }>(
    'SELECT version FROM schema_migrations'
  );
  const applied = new Set(appliedRes.rows.map((r) => r.version));

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(env.migrationsDir, file), 'utf8');
    await db.exec(sql);
    await db.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
    console.log(`[DB] Applied migration: ${file}`);
  }
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  runMigrations()
    .then(async () => {
      console.log(`[DB] Migrations complete (mode: ${db.mode})`);
      await db.close();
    })
    .catch(async (err) => {
      console.error('[DB] Migration failed:', err);
      await db.close();
      process.exit(1);
    });
}
