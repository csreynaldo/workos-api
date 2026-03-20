import dotenv from 'dotenv';
dotenv.config();

const requireEnv = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (value === undefined) throw new Error(`Missing env var: ${key}`);
  return value;
};

export const config = {
  app: {
    env: requireEnv('NODE_ENV', 'development'),
    port: parseInt(requireEnv('PORT', '3001'), 10),
    isDev: (process.env.NODE_ENV ?? 'development') === 'development',
  },
  db: {
    url: requireEnv('DATABASE_URL'),
  },
  redis: {
    host: requireEnv('REDIS_HOST', 'localhost'),
    port: parseInt(requireEnv('REDIS_PORT', '6380'), 10),
  },
  jwt: {
    accessSecret: requireEnv('JWT_ACCESS_SECRET'),
    refreshSecret: requireEnv('JWT_REFRESH_SECRET'),
    accessExpiresIn: requireEnv('JWT_ACCESS_EXPIRES_IN', '15m'),
    refreshExpiresIn: requireEnv('JWT_REFRESH_EXPIRES_IN', '7d'),
  },
  bcrypt: {
    rounds: parseInt(requireEnv('BCRYPT_ROUNDS', '12'), 10),
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY ?? '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
  },
} as const;
