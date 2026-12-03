import crypto from 'crypto';

const runtimeJwtSecret = process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
  ? process.env.JWT_SECRET.trim()
  : crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  jwtSecret: runtimeJwtSecret,
  jwtExpiresIn: '7d',
  flaskServiceUrl: (process.env.FLASK_SERVICE_URL || 'http://127.0.0.1:5001').replace(/\/$/, ''),
  flaskPort: Number(process.env.FLASK_PORT || 5001),
  adminPasscode: process.env.ADMIN_PASSCODE?.trim() || '',
  appUrl: process.env.APP_URL?.trim() || 'http://localhost:3000',
};
