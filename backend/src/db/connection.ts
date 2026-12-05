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
  public mode: 'postgres' | 'pglite' = 'pglite';

  async init(): Promise<void> {
    if (this.initialized) return;

    if (env.databaseUrl) {
      const useSsl =
        env.databaseSsl ||
        env.databaseUrl.includes('supabase.co') ||
        env.databaseUrl.includes('sslmode=require');

      this.pool = new Pool({
        connectionString: env.databaseUrl,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        max: 15,
      });

      // Verify connectivity
      await this.pool.query('SELECT 1');
      this.mode = 'postgres';
      this.initialized = true;
      return;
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
  }
}

export const db = new DatabaseClient();
