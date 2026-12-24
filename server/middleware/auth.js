import jwt from 'jsonwebtoken';
import { getConfig } from '../config.js';

export function signToken(user, config = getConfig()) {
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      name: user.name,
      email: user.email,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required. Sign in to continue.',
    });
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({
      error: 'Authentication required. Sign in to continue.',
    });
  }

  try {
    const payload = jwt.verify(token, getConfig().jwtSecret);
    req.user = {
      id: payload.sub,
      role: payload.role,
      name: payload.name,
      email: payload.email,
    };
    return next();
  } catch {
    return res.status(401).json({
      error: 'Your session is invalid or expired. Please sign in again.',
    });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required. Sign in to continue.',
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action.',
      });
    }
    return next();
  };
}
