import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 4000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/store_rating',
  jwtSecret: process.env.JWT_SECRET || 'development-secret-change-me',
  nodeEnv: process.env.NODE_ENV || 'development'
};
