import http from 'node:http';
import { getConfig, validateStartupConfig } from './config.js';
import { connectDB, disconnectDB } from './db.js';
import { createApp } from './app.js';
import { seedAdminFromEnv } from './services/seedAdmin.js';

async function start() {
  const config = getConfig();
  validateStartupConfig(config);

  await connectDB(config.mongoUri);
  console.log('[db] Connected to MongoDB');

  await seedAdminFromEnv(config);

  const app = createApp();
  const server = http.createServer(app);

  // Phase 2 will attach the ball simulator here.
  // Phase 3 will attach the /ws WebSocket hub to `server` here.

  server.listen(config.port, () => {
    console.log(`[server] Krikbuzz Live listening on port ${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}, shutting down cleanly...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('[server] Fatal startup error:', err.message);
  process.exit(1);
});
