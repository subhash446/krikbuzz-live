import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

const BCRYPT_ROUNDS = 10;

export async function ensureUserAccount({ email, password, name, role }) {
  if (!email || !password) return null;

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    // Keep role in sync only for seeded admin account so env remains authoritative.
    if (role === 'admin' && existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    return { user: existing, created: false };
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    email: normalizedEmail,
    passwordHash,
    name: name || (role === 'admin' ? 'Match Admin' : 'Cricket Fan'),
    role,
  });

  return { user, created: true };
}

export async function seedAdminFromEnv(config) {
  if (!config.adminEmail || !config.adminPassword) {
    console.warn(
      '[seed] ADMIN_EMAIL or ADMIN_PASSWORD not set — skipping admin seed.'
    );
    return null;
  }
  const result = await ensureUserAccount({
    email: config.adminEmail,
    password: config.adminPassword,
    name: config.adminName,
    role: 'admin',
  });
  console.log(
    result.created
      ? `[seed] Created admin user: ${result.user.email}`
      : `[seed] Admin user already exists: ${result.user.email}`
  );
  return result;
}
