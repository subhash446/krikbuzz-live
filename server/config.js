import dotenv from 'dotenv';

dotenv.config();

export function getConfig() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 3000,
    mongoUri: process.env.MONGODB_URI || '',
    jwtSecret: process.env.JWT_SECRET || '',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
    adminPassword: process.env.ADMIN_PASSWORD || '',
    adminName: (process.env.ADMIN_NAME || 'Match Admin').trim(),
    testFanEmail: (process.env.TEST_FAN_EMAIL || '').trim().toLowerCase(),
    testFanPassword: process.env.TEST_FAN_PASSWORD || '',
    simIntervalMs: Number(process.env.SIM_INTERVAL_MS) || 2500,
    maxRetainedCycles: Number(process.env.MAX_RETAINED_CYCLES) || 20,
    chatHistoryLimit: Number(process.env.CHAT_HISTORY_LIMIT) || 500,
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS) || 4000,
    redisUrl: process.env.REDIS_URL || '',
  };
}

export function validateStartupConfig(cfg) {
  const missing = [];
  if (!cfg.mongoUri) missing.push('MONGODB_URI');
  if (!cfg.jwtSecret || cfg.jwtSecret.length < 16) {
    missing.push('JWT_SECRET (at least 16 characters)');
  }
  if (missing.length > 0) {
    throw new Error(
      `Missing or invalid required environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill in the values.`
    );
  }
}
