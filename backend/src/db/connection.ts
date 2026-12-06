import fs from 'node:fs';
import { Pool } from 'pg';
import { PGlite } from '@electric-sql/pglite';
import { env } from '../config/env.js';

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

class DatabaseClient {
  private pool: Pool | null = null;
  private pglite: PGlite | null = null;
  private initialized = false;
  private initPromise: Promise<void> | null = null;
  public mode: 'postgres' | 'pglite' = 'pglite';

  async init(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.performInit().catch((err) => {
      this.initPromise = null;
      throw err;
    });

    return this.initPromise;
  }

  private async performInit(): Promise<void> {
    if (env.databaseUrl) {
      if (/:\[[^\]]+\]@/.test(env.databaseUrl)) {
        throw new Error(
          'DATABASE_URL password appears to be wrapped in square brackets [ ]. Remove the [ and ] brackets around your password.'
        );
      }

      const useSsl =
        env.databaseSsl ||
        env.databaseUrl.includes('supabase.co') ||
        env.databaseUrl.includes('sslmode=require') ||
        env.isProd;

      this.pool = new Pool({
        connectionString: env.databaseUrl,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        max: env.isVercel ? 5 : 15,
        idleTimeoutMillis: env.isVercel ? 10000 : 30000,
        connectionTimeoutMillis: 10000,
      });

      this.pool.on('error', (err) => {
        console.error('[DB] Unexpected idle PostgreSQL client error:', err.message);
      });

      await this.pool.query('SELECT 1');
      this.mode = 'postgres';
      this.initialized = true;
      return;
    }

    if (env.isVercel || (env.isProd && !env.pgliteMemory)) {
      throw new Error(
        'DATABASE_URL is required in production/serverless deployments. Local PGlite storage is only supported in local development.'
      );
    }

    if (!env.pgliteMemory) {
      fs.mkdirSync(env.pgDataDir, { recursive: true });
      this.pglite = new PGlite(env.pgDataDir);
    } else {
      this.pglite = new PGlite();
    }
    await this.pglite.waitReady;
    this.mode = 'pglite';
    this.initialized = true;
  }

  async query<T = Record<string, unknown>>(
    text: string,
    params: unknown[] = []
  ): Promise<QueryResult<T>> {
    await this.init();

    if (this.pool) {
      const res = await this.pool.query(text, params);
      return {
        rows: res.rows as T[],
        rowCount: res.rowCount ?? res.rows.length,
      };
    }

    if (this.pglite) {
      const res = await this.pglite.query<T>(text, params);
      return {
        rows: res.rows,
        rowCount: res.affectedRows ?? res.rows.length,
      };
    }

    throw new Error('Database client is not initialized');
  }

  async exec(sql: string): Promise<void> {
    await this.init();

    if (this.pool) {
      await this.pool.query(sql);
      return;
    }

    if (this.pglite) {
      await this.pglite.exec(sql);
      return;
    }

    throw new Error('Database client is not initialized');
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
    if (this.pglite) {
      await this.pglite.close();
      this.pglite = null;
    }
    this.initialized = false;
    this.initPromise = null;
  }
}

export const db = new DatabaseClient();
