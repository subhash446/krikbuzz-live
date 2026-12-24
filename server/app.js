import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import healthRouter from './routes/health.js';
import { createAuthRouter } from './routes/auth.js';
import { createRateLimitMiddleware } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIST = path.resolve(__dirname, '../client/dist');

export function createApp(options = {}) {
  const app = express();

  app.disable('x-powered-by');
  // Needed on Render so req.ip reflects the real client IP behind the proxy.
  app.set('trust proxy', 1);

  // Lightweight security headers (no extra dependency needed).
  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('X-Frame-Options', 'DENY');
    res.set('Referrer-Policy', 'same-origin');
    next();
  });

  app.use(express.json({ limit: '100kb' }));

  const loginLimiter =
    options.loginLimiter ||
    createRateLimitMiddleware({
      windowMs: 15 * 60 * 1000,
      max: 10,
      keyFn: (req) => req.ip || 'unknown',
      message: 'Too many login attempts. Please wait a few minutes and try again.',
    });

  // Expose API routes
  app.use('/api/health', healthRouter);
  app.use('/api/auth', createAuthRouter({ loginLimiter }));

  // Optional extra routers (mounted in tests or future phases)
  if (typeof options.registerRoutes === 'function') {
    options.registerRoutes(app);
  }

  // Return JSON 404 for unknown API paths instead of serving index.html.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built React app from the same origin when available.
  if (fs.existsSync(CLIENT_DIST)) {
    app.use(express.static(CLIENT_DIST));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(CLIENT_DIST, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
