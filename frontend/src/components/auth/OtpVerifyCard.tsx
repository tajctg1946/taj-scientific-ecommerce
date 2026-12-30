import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, RefreshCw, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import type { User } from '../../types';

interface OtpVerifyCardProps {
  email: string;
  purpose: 'login' | 'verify_email';
  initialMessage?: string;
  onVerified: (user: User) => void;
  onBack: () => void;
}

export const OtpVerifyCard: React.FC<OtpVerifyCardProps> = ({
  email,
  purpose,
  initialMessage,
  onVerified,
  onBack,
}) => {
  const { verifyOtp, requestOtp } = useAuth();
  const toast = useToast();

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(45);
  const [error, setError] = useState('');
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => prev.map((d, i) => (i === index ? '' : d)));
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      pasted.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setDigits(next);
      inputRefs.current[Math.min(5, pasted.length)]?.focus();
      return;
    }

    setDigits((prev) => prev.map((d, i) => (i === index ? clean : d)));
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const code = digits.join('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const user = await verifyOtp(email, code);
      toast.success('Email verified successfully.');
      onVerified(user);
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid or expired verification code.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      const res = await requestOtp(email, purpose);
      toast.success(res.message);
      setDigits(['', '', '', '', '', '']);
      setCooldown(45);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to resend verification code right now.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mt-5">
      <div className="rounded-md border border-brand-primary/20 bg-brand-primary-tint/60 p-3.5 text-center">
        <div className="mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary text-white">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <p className="text-xs font-semibold text-brand-charcoal">
          {purpose === 'verify_email' ? 'Verify Your Email Address' : 'Enter Login Verification Code'}
        </p>
        <p className="mt-1 text-xs text-brand-slate">
          {initialMessage || `We sent a 6-digit code to ${email}.`}
        </p>
        <p className="mt-0.5 font-mono text-xs font-semibold text-brand-primary">{email}</p>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div>
          <label className="mb-2 block text-center text-xs font-semibold text-brand-charcoal">
            6-Digit Verification Code
          </label>
          <div className="flex justify-center gap-2">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                maxLength={6}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                aria-label={`Verification digit ${idx + 1}`}
                className="h-12 w-11 rounded-md border border-brand-slate-light bg-white text-center font-mono text-xl font-bold text-brand-primary shadow-sm transition-colors focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 sm:h-13 sm:w-12"
              />
            ))}
          </div>
        </div>

        <button type="submit" disabled={submitting || code.length !== 6} className="btn-primary w-full py-2.5">
          {submitting ? 'Verifying...' : 'Verify & Continue'}
        </button>
      </form>

      <div className="mt-4 flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 font-medium text-brand-slate hover:text-brand-charcoal"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Change email
        </button>

        <button
          type="button"
          disabled={cooldown > 0 || resending}
          onClick={handleResend}
          className="inline-flex items-center gap-1 font-semibold text-brand-primary hover:underline disabled:cursor-not-allowed disabled:text-brand-slate"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
          {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? 'Sending...' : 'Resend Code'}
        </button>
      </div>
    </div>
  );
};
