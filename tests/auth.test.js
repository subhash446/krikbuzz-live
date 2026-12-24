import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../server/app.js';
import { User } from '../server/models/User.js';
import { requireAuth, requireRole, signToken } from '../server/middleware/auth.js';
import { createRateLimitMiddleware } from '../server/middleware/rateLimit.js';
import { seedAdminFromEnv } from '../server/services/seedAdmin.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-at-least-32-chars-long';
process.env.JWT_EXPIRES_IN = '1h';

function makeInMemoryUsers() {
  const rows = [];
  let nextId = 1;

  vi.spyOn(User, 'findOne').mockImplementation(async (query) => {
    const email = query?.email?.toLowerCase();
    return rows.find((u) => u.email === email) || null;
  });

  vi.spyOn(User, 'findById').mockImplementation(async (id) => {
    return rows.find((u) => String(u._id) === String(id)) || null;
  });

  vi.spyOn(User, 'create').mockImplementation(async (data) => {
    if (rows.some((u) => u.email === data.email)) {
      const err = new Error('duplicate key');
      err.code = 11000;
      throw err;
    }
    const doc = {
      _id: `user-${nextId++}`,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      name: data.name,
      role: data.role,
      createdAt: new Date(),
      async save() {
        return this;
      },
    };
    rows.push(doc);
    return doc;
  });

  return rows;
}

function buildTestApp(loginLimiter) {
  return createApp({
    loginLimiter,
    registerRoutes(app) {
      app.get('/api/test/protected', requireAuth, (req, res) => {
        res.json({ ok: true, user: req.user });
      });
      app.post(
        '/api/test/admin-only',
        requireAuth,
        requireRole('admin'),
        (_req, res) => {
          res.json({ ok: true, role: 'admin' });
        }
      );
    },
  });
}

describe('Phase 1: Health, Auth, Roles, Rate Limiting', () => {
  let users;
  let loginLimiter;
  let app;

  beforeEach(() => {
    vi.restoreAllMocks();
    users = makeInMemoryUsers();
    loginLimiter = createRateLimitMiddleware({
      windowMs: 60_000,
      max: 3,
      keyFn: (req) => req.ip || 'test',
      message: 'Too many login attempts. Please wait a few minutes and try again.',
    });
    app = buildTestApp(loginLimiter);
  });

  it('GET /api/health returns {"status":"ok"}', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('unknown /api route returns JSON 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeTruthy();
  });

  it('POST /api/auth/signup creates a fan, hashes password, and ignores role=admin', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      email: 'Priya@Example.com',
      password: 'strongpassword',
      name: 'Priya Shah',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('priya@example.com');
    expect(res.body.user.name).toBe('Priya Shah');
    expect(res.body.user.role).toBe('fan');
    expect(res.body.user.passwordHash).toBeUndefined();

    // Password stored as bcrypt hash, not plaintext
    expect(users).toHaveLength(1);
    expect(users[0].passwordHash).not.toBe('strongpassword');
    const matches = await bcrypt.compare('strongpassword', users[0].passwordHash);
    expect(matches).toBe(true);
  });

  it('POST /api/auth/signup rejects invalid inputs with 400', async () => {
    const badEmail = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'not-an-email', password: 'password123', name: 'Test' });
    expect(badEmail.status).toBe(400);

    const shortPw = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'a@b.com', password: '123', name: 'Test' });
    expect(shortPw.status).toBe(400);

    const missingName = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'a@b.com', password: 'password123', name: '' });
    expect(missingName.status).toBe(400);
  });

  it('POST /api/auth/signup returns 409 for duplicate email', async () => {
    const first = await request(app).post('/api/auth/signup').send({
      email: 'dup@example.com',
      password: 'password123',
      name: 'First',
    });
    expect(first.status).toBe(201);

    const second = await request(app).post('/api/auth/signup').send({
      email: 'DUP@example.com',
      password: 'password123',
      name: 'Second',
    });
    expect(second.status).toBe(409);
  });

  it('POST /api/auth/login returns token for valid credentials and 401 for bad ones', async () => {
    await request(app).post('/api/auth/signup').send({
      email: 'fan@example.com',
      password: 'secretpassword',
      name: 'Fan One',
    });

    const ok = await request(app).post('/api/auth/login').send({
      email: 'fan@example.com',
      password: 'secretpassword',
    });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();
    expect(ok.body.user.role).toBe('fan');
    expect(ok.body.user.passwordHash).toBeUndefined();

    const wrongPw = await request(app).post('/api/auth/login').send({
      email: 'fan@example.com',
      password: 'wrongpassword',
    });
    expect(wrongPw.status).toBe(401);

    const unknown = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'wrongpassword',
    });
    expect(unknown.status).toBe(401);
    expect(wrongPw.body.error).toBe(unknown.body.error);
  });

  it('POST /api/auth/login enforces rate limit with 429', async () => {
    for (let i = 0; i < 3; i += 1) {
      const attempt = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'wrongpassword',
      });
      expect(attempt.status).toBe(401);
    }

    const blocked = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'wrongpassword',
    });
    expect(blocked.status).toBe(429);
    expect(blocked.headers['retry-after']).toBeTruthy();
  });

  it('requireAuth returns 401 without valid Bearer token and passes with valid token', async () => {
    const noHeader = await request(app).get('/api/test/protected');
    expect(noHeader.status).toBe(401);

    const badToken = await request(app)
      .get('/api/test/protected')
      .set('Authorization', 'Bearer not-a-valid-jwt');
    expect(badToken.status).toBe(401);

    const expiredToken = jwt.sign(
      { sub: 'u1', role: 'fan', name: 'Old', email: 'old@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expired = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expired.status).toBe(401);

    const signup = await request(app).post('/api/auth/signup').send({
      email: 'ok@example.com',
      password: 'password123',
      name: 'Ok User',
    });
    const allowed = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.user.role).toBe('fan');

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${signup.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('ok@example.com');
    expect(me.body.user.passwordHash).toBeUndefined();
  });

  it('requireRole returns 403 for fan and 200 for admin', async () => {
    const fanToken = signToken({
      _id: 'fan-1',
      email: 'fan@example.com',
      name: 'Fan',
      role: 'fan',
    });
    const fanRes = await request(app)
      .post('/api/test/admin-only')
      .set('Authorization', `Bearer ${fanToken}`);
    expect(fanRes.status).toBe(403);

    const adminToken = signToken({
      _id: 'admin-1',
      email: 'admin@example.com',
      name: 'Admin',
      role: 'admin',
    });
    const adminRes = await request(app)
      .post('/api/test/admin-only')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body).toEqual({ ok: true, role: 'admin' });
  });

  it('seedAdminFromEnv creates admin idempotently from env config', async () => {
    const cfg = {
      adminEmail: 'admin@krikbuzz.example',
      adminPassword: 'strong-admin-password',
      adminName: 'Match Admin',
    };

    const first = await seedAdminFromEnv(cfg);
    expect(first.created).toBe(true);
    expect(first.user.role).toBe('admin');

    const second = await seedAdminFromEnv(cfg);
    expect(second.created).toBe(false);
    expect(users).toHaveLength(1);
  });
});
