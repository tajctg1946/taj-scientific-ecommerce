import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { env } from '../config/env.js';

export async function ensureInitialAdmin() {
  if (!env.admin.email || !env.admin.password) {
    return { created: false, reason: 'ADMIN_EMAIL or ADMIN_PASSWORD not configured.' };
  }

  const normalizedEmail = env.admin.email.toLowerCase().trim();
  const existingAdmin = await User.findOne({ email: normalizedEmail });

  if (existingAdmin) {
    if (existingAdmin.role !== 'admin' || !existingAdmin.isEmailVerified) {
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      existingAdmin.isEmailVerified = true;
      await existingAdmin.save();
      return { created: false, updated: true, email: normalizedEmail };
    }
    return { created: false, exists: true, email: normalizedEmail };
  }

  const passwordHash = await bcrypt.hash(env.admin.password, 12);
  await User.create({
    name: env.admin.name || 'Taj Administrator',
    email: normalizedEmail,
    phone: env.admin.phone || '+8801737634507',
    passwordHash,
    role: 'admin',
    isActive: true,
    isEmailVerified: true,
  });

  console.log(`[AdminInit] Created initial administrator account: ${normalizedEmail}`);
  return { created: true, email: normalizedEmail };
}
