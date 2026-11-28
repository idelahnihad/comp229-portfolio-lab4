import dotenv from 'dotenv';

dotenv.config();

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
