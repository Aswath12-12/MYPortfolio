import session from 'express-session';
import { db } from './connection.js';
import { env } from '../config/env.js';

export class PostgresSessionStore extends session.Store {
  private pruneTimer: NodeJS.Timeout | null = null;

  constructor() {
    super();
    // Only run periodic pruning timer in long-lived Node servers, not serverless functions
    if (!env.isVercel) {
      this.pruneTimer = setInterval(() => {
        void this.pruneExpired();
      }, 15 * 60 * 1000);
      this.pruneTimer.unref();
    }
  }

  async pruneExpired(): Promise<void> {
    try {
      await db.query('DELETE FROM user_sessions WHERE expire < NOW()');
    } catch {
      // Ignore prune failures during shutdown or early boot
    }
  }

  get(
    sid: string,
    callback: (err?: unknown, session?: session.SessionData | null) => void
  ): void {
    db.query<{ sess: session.SessionData }>(
      'SELECT sess FROM user_sessions WHERE sid = $1 AND expire >= NOW()',
      [sid]
    )
      .then((res) => {
        if (res.rows.length === 0) return callback(null, null);
        const raw = res.rows[0].sess;
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return callback(null, parsed);
      })
      .catch((err) => callback(err));
  }

  set(
    sid: string,
    sess: session.SessionData,
    callback?: (err?: unknown) => void
  ): void {
    const maxAge = sess.cookie?.maxAge ?? 24 * 60 * 60 * 1000;
    const expire = new Date(Date.now() + maxAge).toISOString();

    db.query(
      `INSERT INTO user_sessions (sid, sess, expire)
       VALUES ($1, $2::jsonb, $3::timestamptz)
       ON CONFLICT (sid)
       DO UPDATE SET sess = EXCLUDED.sess, expire = EXCLUDED.expire`,
      [sid, JSON.stringify(sess), expire]
    )
      .then(() => callback?.())
      .catch((err) => callback?.(err));
  }

  destroy(sid: string, callback?: (err?: unknown) => void): void {
    db.query('DELETE FROM user_sessions WHERE sid = $1', [sid])
      .then(() => callback?.())
      .catch((err) => callback?.(err));
  }

  touch(
    sid: string,
    sess: session.SessionData,
    callback?: (err?: unknown) => void
  ): void {
    const maxAge = sess.cookie?.maxAge ?? 24 * 60 * 60 * 1000;
    const expire = new Date(Date.now() + maxAge).toISOString();

    db.query('UPDATE user_sessions SET expire = $2::timestamptz WHERE sid = $1', [
      sid,
      expire,
    ])
      .then(() => callback?.())
      .catch((err) => callback?.(err));
  }
}
