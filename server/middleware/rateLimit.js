/**
 * Simple in-memory fixed-window rate limiter.
 * Returns a check function usable in Express middleware or async services.
 * In Phase 13, this interface can be swapped to Redis INCR/EXPIRE with no route changes.
 */
export function createWindowLimiter({ windowMs, max }) {
  const hits = new Map();

  function check(key) {
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    if (entry.count >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    entry.count += 1;
    return { allowed: true, remaining: max - entry.count, retryAfterSec: 0 };
  }

  function reset() {
    hits.clear();
  }

  // Periodically clear expired entries so memory stays bounded.
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, Math.max(windowMs, 30_000));

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return { check, reset };
}

export function createRateLimitMiddleware({ windowMs, max, keyFn, message }) {
  const limiter = createWindowLimiter({ windowMs, max });

  function middleware(req, res, next) {
    const key = keyFn ? keyFn(req) : req.ip || 'unknown';
    const result = limiter.check(key);

    if (!result.allowed) {
      res.set('Retry-After', String(result.retryAfterSec));
      return res.status(429).json({ error: message });
    }

    return next();
  }

  middleware.reset = limiter.reset;
  return middleware;
}
