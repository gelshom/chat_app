import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load `.env` from the server folder root (two levels up from src/).
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const env = process.env;

export const config = {
  port: Number(env.PORT) || 4000,
  publicUrl: env.PUBLIC_URL || 'http://localhost:4000',
  jwtAccessSecret: env.JWT_ACCESS_SECRET || 'dev-access-secret',
  jwtRefreshSecret: env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
  jwtAccessTtl: env.JWT_ACCESS_TTL || '15m',
  jwtRefreshTtl: env.JWT_REFRESH_TTL || '30d',
  corsOrigin: (env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
  dbFile: env.DB_FILE || path.resolve(__dirname, '../data/app.json'),
  uploadDir: env.UPLOAD_DIR || path.resolve(__dirname, '../uploads'),
  smtp: {
    host: env.SMTP_HOST || null,
    port: Number(env.SMTP_PORT) || 587,
    user: env.SMTP_USER || null,
    pass: env.SMTP_PASS || null,
    from: env.MAIL_FROM || 'ChatApp <noreply@chatapp.local>',
  },
  otpIssuer: env.OTP_ISSUER || 'ChatApp',
};

export const SERVER_ROOT = path.resolve(__dirname, '..');