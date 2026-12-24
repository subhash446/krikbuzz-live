import { getConfig } from '../server/config.js';
import { connectDB, disconnectDB } from '../server/db.js';
import { ensureUserAccount, seedAdminFromEnv } from '../server/services/seedAdmin.js';

async function main() {
  const config = getConfig();
  if (!config.mongoUri) {
    throw new Error('MONGODB_URI must be set before running npm run seed.');
  }

  await connectDB(config.mongoUri);
  await seedAdminFromEnv(config);

  if (config.testFanEmail && config.testFanPassword) {
    const result = await ensureUserAccount({
      email: config.testFanEmail,
      password: config.testFanPassword,
      name: 'Demo Fan',
      role: 'fan',
    });
    console.log(
      result.created
        ? `[seed] Created test fan user: ${result.user.email}`
        : `[seed] Test fan user already exists: ${result.user.email}`
    );
  }
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
