import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User, toPublicUser } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { validateLoginInput, validateSignupInput } from '../utils/validation.js';

const BCRYPT_ROUNDS = 10;

export function createAuthRouter({ loginLimiter }) {
  const router = Router();

  // POST /api/auth/signup { email, password, name }
  // Always creates a "fan" account, ignoring any role supplied in the request body.
  router.post('/signup', async (req, res, next) => {
    try {
      const check = validateSignupInput(req.body);
      if (!check.ok) {
        return res.status(400).json({ error: check.error });
      }

      const { email, password, name } = check.value;
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({
          error: 'An account with this email already exists. Try signing in instead.',
        });
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const user = await User.create({
        email,
        passwordHash,
        name,
        role: 'fan',
      });

      const token = signToken(user);
      return res.status(201).json({
        token,
        user: toPublicUser(user),
      });
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          error: 'An account with this email already exists. Try signing in instead.',
        });
      }
      return next(err);
    }
  });

  // POST /api/auth/login { email, password }
  router.post('/login', loginLimiter, async (req, res, next) => {
    try {
      const check = validateLoginInput(req.body);
      if (!check.ok) {
        return res.status(400).json({ error: check.error });
      }

      const { email, password } = check.value;
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({
          error: 'Incorrect email or password. Please try again.',
        });
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        return res.status(401).json({
          error: 'Incorrect email or password. Please try again.',
        });
      }

      const token = signToken(user);
      return res.json({
        token,
        user: toPublicUser(user),
      });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/auth/me (helper for client session restore)
  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(401).json({
          error: 'Account not found. Please sign in again.',
        });
      }
      return res.json({ user: toPublicUser(user) });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
