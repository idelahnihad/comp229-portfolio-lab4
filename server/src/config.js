import dotenv from 'dotenv';

dotenv.config();

export function assertProductionConfig({ seed = false } = {}) {
  if (process.env.NODE_ENV !== 'production') return;
  for (const name of ['MONGO_URI', 'JWT_SECRET', ...(seed ? ['ADMIN_EMAIL', 'ADMIN_PASSWORD'] : [])]) {
    if (!process.env[name]?.trim()) throw new Error(`Set ${name} before running in production.`);
  }
  if (process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.');
  if (seed && (process.env.ADMIN_PASSWORD.length < 12 || process.env.ADMIN_PASSWORD === 'Admin123!')) {
    throw new Error('Choose a unique administrator password of at least 12 characters.');
  }
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nihad_portfolio',
  jwtSecret: process.env.JWT_SECRET || 'local-development-only-change-this-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:7100,http://127.0.0.1:7100,http://localhost:5173,http://127.0.0.1:5173',
  admin: {
    name: process.env.ADMIN_NAME || 'Nihad Idelah',
    email: process.env.ADMIN_EMAIL || 'admin@nihadportfolio.com',
    password: process.env.ADMIN_PASSWORD || 'Admin123!',
  },
};
