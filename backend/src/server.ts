import { env } from './config/env.js';
import { db } from './db/connection.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';

async function startServer() {
  await seedDatabase();
  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(
      `[ASWATH.DEV] API Server listening on http://localhost:${env.port} (DB mode: ${db.mode})`
    );
  });

  const shutdown = async () => {
    console.log('[ASWATH.DEV] Shutting down gracefully...');
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('[ASWATH.DEV] Failed to start server:', err);
  process.exit(1);
});
