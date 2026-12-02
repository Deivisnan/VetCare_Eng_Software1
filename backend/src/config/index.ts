import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env first, fallback to monorepo root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const config = {
  port: Number(process.env.PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  apiPrefix: '/api',
  database: {
    connectionString:
      process.env.DATABASE_URL ||
      'postgresql://vetcare:vetcare_secure_2026@localhost:5434/vetcare_db',
    max: Number(process.env.DB_POOL_MAX) || 20,
    idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT_MS) || 30000,
    connectionTimeoutMillis: Number(process.env.DB_CONNECTION_TIMEOUT_MS) || 5000,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'vetcare_super_secret_jwt_key_change_in_production_2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
  },
};
