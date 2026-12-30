import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (value) => {
  if (!value) return ['http://localhost:5173', 'http://localhost:4173'];
  return value
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'dev-only-jwt-secret-change-in-production'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: parseOrigins(process.env.CLIENT_URL),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  admin: {
    name: process.env.ADMIN_NAME || 'Taj Administrator',
    email: process.env.ADMIN_EMAIL || '',
    phone: process.env.ADMIN_PHONE || '+8801737634507',
    password: process.env.ADMIN_PASSWORD || '',
  },
  emailjs: {
    serviceId: (process.env.EMAILJS_SERVICE_ID || process.env.VITE_EMAILJS_SERVICE_ID || '').trim(),
    otpTemplateId: (
      process.env.EMAILJS_OTP_TEMPLATE_ID ||
      process.env.EMAILJS_TEMPLATE_ID ||
      process.env.VITE_EMAILJS_OTP_TEMPLATE_ID ||
      process.env.VITE_EMAILJS_TEMPLATE_ID ||
      ''
    ).trim(),
    publicKey: (process.env.EMAILJS_PUBLIC_KEY || process.env.VITE_EMAILJS_PUBLIC_KEY || '').trim(),
    privateKey: (process.env.EMAILJS_PRIVATE_KEY || '').trim(),
  },
  bkash: {
    mode: process.env.BKASH_MODE || 'manual',
    baseUrl: process.env.BKASH_BASE_URL || '',
    appKey: process.env.BKASH_APP_KEY || '',
    appSecret: process.env.BKASH_APP_SECRET || '',
    username: process.env.BKASH_USERNAME || '',
    password: process.env.BKASH_PASSWORD || '',
  },
};

export function assertRequiredEnv() {
  const missing = [];
  if (!env.mongodbUri) missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
