import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const rawSecret = process.env.JWT_SECRET;

if (isProduction && (!rawSecret || rawSecret.length < 32)) {
  throw new Error('JWT_SECRET must be set and at least 32 characters in production.');
}

// In local dev without JWT_SECRET configured, derive an ephemeral secret rather than hardcoding a weak one
const jwtSecret = rawSecret || crypto.randomBytes(48).toString('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || process.env.MONGO_URI || '',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieName: process.env.COOKIE_NAME || 'tb_session',
  restaurant: {
    name: process.env.RESTAURANT_NAME || 'TableBite Cafe',
    address: process.env.RESTAURANT_ADDRESS || '123 Main Street, City Center',
    hours: process.env.RESTAURANT_HOURS || '9:00 AM - 10:00 PM',
    contact: process.env.RESTAURANT_CONTACT || '+91 98765 43210',
    currency: process.env.RESTAURANT_CURRENCY || 'INR',
    timezone: process.env.RESTAURANT_TIMEZONE || 'Asia/Kolkata',
  },
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  allowSeedInProduction: process.env.ALLOW_SEED_IN_PRODUCTION === 'true',
};
