import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signAuthToken, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { isEmailJsOtpConfigured, sendOtpEmail } from '../services/emailjsService.js';

const OTP_EXPIRY_MINUTES = 10;
const OTP_RESEND_COOLDOWN_MS = 45 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

function constantTimeHashEqual(hashA, hashB) {
  if (!hashA || !hashB || hashA.length !== hashB.length) return false;
  return crypto.timingSafeEqual(Buffer.from(hashA, 'hex'), Buffer.from(hashB, 'hex'));
}

async function issueAndSendOtp(user, purpose = 'login') {
  const now = Date.now();
  if (user.otpLastSentAt && now - user.otpLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - user.otpLastSentAt.getTime())) / 1000);
    throw new AppError(`Please wait ${waitSec} second(s) before requesting another verification code.`, 429);
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  user.otpCodeHash = hashOtp(otpCode);
  user.otpExpiresAt = new Date(now + OTP_EXPIRY_MINUTES * 60 * 1000);
  user.otpPurpose = purpose;
  user.otpAttempts = 0;
  user.otpLastSentAt = new Date(now);
  await user.save();

  await sendOtpEmail({
    toEmail: user.email,
    toName: user.name,
    otpCode,
    expiryMinutes: OTP_EXPIRY_MINUTES,
  });

  return { expiryMinutes: OTP_EXPIRY_MINUTES };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() }).select('+otpLastSentAt');
  if (existing) {
    // If an unverified customer retries registration, re-trigger verification cleanly
    if (existing.role === 'customer' && !existing.isEmailVerified && isEmailJsOtpConfigured()) {
      await issueAndSendOtp(existing, 'verify_email');
      return res.status(200).json({
        success: true,
        requiresOtp: true,
        email: existing.email,
        expiryMinutes: OTP_EXPIRY_MINUTES,
        message: 'A 6-digit verification code has been sent to your email address.',
      });
    }
    throw new AppError('An account with this email address already exists.', 409);
  }

  const otpEnabled = isEmailJsOtpConfigured();
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    passwordHash,
    role: 'customer', // Strictly enforce customer role on public registration
    isActive: true,
    isEmailVerified: !otpEnabled,
    lastLoginAt: otpEnabled ? undefined : new Date(),
  });

  if (otpEnabled) {
    try {
      await issueAndSendOtp(user, 'verify_email');
    } catch (err) {
      // Remove freshly created unverified user if OTP dispatch failed so user can retry cleanly
      await User.deleteOne({ _id: user._id });
      throw err;
    }

    return res.status(201).json({
      success: true,
      requiresOtp: true,
      email: user.email,
      expiryMinutes: OTP_EXPIRY_MINUTES,
      message: 'Account created. Please enter the 6-digit verification code sent to your email.',
    });
  }

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    requiresOtp: false,
    message: 'Account created successfully.',
    token,
    user: user.toJSON(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash +otpLastSentAt');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact +8801737634507 for assistance.', 403);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401);
  }

  // Enforce email verification for customer accounts when EmailJS OTP is active
  if (user.role === 'customer' && !user.isEmailVerified && isEmailJsOtpConfigured()) {
    await issueAndSendOtp(user, 'verify_email');
    return res.json({
      success: true,
      requiresOtp: true,
      email: user.email,
      expiryMinutes: OTP_EXPIRY_MINUTES,
      message: 'Please verify your email address. We sent a 6-digit code to your inbox.',
    });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  res.json({
    success: true,
    requiresOtp: false,
    message: 'Signed in successfully.',
    token,
    user: user.toJSON(),
  });
});

export const requestOtp = asyncHandler(async (req, res) => {
  const { email, purpose = 'login' } = req.body;

  if (!isEmailJsOtpConfigured()) {
    throw new AppError(
      'Email OTP login is not configured on the server yet. Please add EMAILJS_SERVICE_ID, EMAILJS_OTP_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, and EMAILJS_PRIVATE_KEY.',
      503
    );
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+otpLastSentAt');
  if (!user) {
    throw new AppError('No account found with this email address. Please register first.', 404);
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact +8801737634507 for assistance.', 403);
  }
  if (user.role === 'admin') {
    throw new AppError('Administrator accounts must sign in using email and password on the Admin Portal.', 403);
  }

  await issueAndSendOtp(user, purpose);

  res.json({
    success: true,
    email: user.email,
    expiryMinutes: OTP_EXPIRY_MINUTES,
    message: `A 6-digit verification code has been sent to ${user.email}.`,
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+otpCodeHash +otpExpiresAt +otpPurpose +otpAttempts +otpLastSentAt'
  );

  if (!user) {
    throw new AppError('Invalid verification code or email address.', 400);
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact +8801737634507 for assistance.', 403);
  }
  if (!user.otpCodeHash || !user.otpExpiresAt) {
    throw new AppError('No active verification code found. Please request a new code.', 400);
  }
  if (user.otpExpiresAt.getTime() < Date.now()) {
    user.otpCodeHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpPurpose = '';
    user.otpAttempts = 0;
    await user.save();
    throw new AppError('This verification code has expired. Please request a new code.', 400);
  }
  if ((user.otpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
    user.otpCodeHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpPurpose = '';
    user.otpAttempts = 0;
    await user.save();
    throw new AppError('Too many incorrect attempts. Please request a new verification code.', 429);
  }

  const submittedHash = hashOtp(otp);
  if (!constantTimeHashEqual(user.otpCodeHash, submittedHash)) {
    user.otpAttempts = (user.otpAttempts || 0) + 1;
    await user.save();
    const remaining = Math.max(0, OTP_MAX_ATTEMPTS - user.otpAttempts);
    throw new AppError(
      remaining > 0
        ? `Incorrect verification code. ${remaining} attempt(s) remaining.`
        : 'Too many incorrect attempts. Please request a new verification code.',
      400
    );
  }

  // OTP verified — clear OTP fields, mark email verified, and issue session
  user.isEmailVerified = true;
  user.otpCodeHash = undefined;
  user.otpExpiresAt = undefined;
  user.otpPurpose = '';
  user.otpAttempts = 0;
  user.otpLastSentAt = undefined;
  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Email verified and signed in successfully.',
    token,
    user: user.toJSON(),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toJSON(),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordResetTokenHash +passwordResetExpiresAt'
  );

  const response = {
    success: true,
    message:
      'If an account exists for that email address, a password reset token has been generated. For immediate assistance, contact +8801737634507.',
  };

  if (!user || !user.isActive) {
    return res.json(response);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  if (!env.isProduction) {
    response.devResetToken = rawToken;
  }

  res.json(response);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully. You may now sign in with your new password.',
  });
});
