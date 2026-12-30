import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function getMissingEmailJsOtpVars() {
  const { serviceId, otpTemplateId, publicKey, privateKey } = env.emailjs;
  const valid = (v) => Boolean(v && !v.startsWith('your_'));
  const missing = [];
  if (!valid(serviceId)) missing.push('EMAILJS_SERVICE_ID');
  if (!valid(otpTemplateId)) missing.push('EMAILJS_OTP_TEMPLATE_ID');
  if (!valid(publicKey)) missing.push('EMAILJS_PUBLIC_KEY');
  if (!valid(privateKey)) missing.push('EMAILJS_PRIVATE_KEY');
  return missing;
}

export function isEmailJsOtpConfigured() {
  return getMissingEmailJsOtpVars().length === 0;
}

export async function sendOtpEmail({ toEmail, toName, otpCode, expiryMinutes = 10 }) {
  if (!isEmailJsOtpConfigured()) {
    throw new AppError(
      'Email OTP service is not configured on the server. Please add EMAILJS_SERVICE_ID, EMAILJS_OTP_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, and EMAILJS_PRIVATE_KEY.',
      503
    );
  }

  const payload = {
    service_id: env.emailjs.serviceId,
    template_id: env.emailjs.otpTemplateId,
    user_id: env.emailjs.publicKey,
    accessToken: env.emailjs.privateKey,
    template_params: {
      to_email: toEmail,
      to_name: toName || 'Valued Customer',
      otp_code: String(otpCode),
      expiry_minutes: String(expiryMinutes),
    },
  };

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    console.error('[EmailJS OTP Error]', response.status, errorText);
    throw new AppError(
      'Could not send the OTP verification email. Please verify your EmailJS settings (and ensure non-browser API access is enabled in EmailJS Security settings).',
      502
    );
  }

  return { sent: true };
}
