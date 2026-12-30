import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail, ShieldCheck, AlertCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { OtpVerifyCard } from '../components/auth/OtpVerifyCard';
import { extractErrorMessage } from '../utils/format';
import type { User } from '../types';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginPageProps {
  adminMode?: boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({ adminMode = false }) => {
  const { login, requestOtp, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [authTab, setAuthTab] = useState<'password' | 'otp'>('password');
  const [serverError, setServerError] = useState('');

  // Email OTP state
  const [otpEmailInput, setOtpEmailInput] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [pendingOtp, setPendingOtp] = useState<{
    email: string;
    purpose: 'login' | 'verify_email';
    message?: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const redirectTo = (location.state as { from?: string } | null)?.from;

  const finishLogin = (user: User) => {
    toast.success(`Welcome back, ${user.name}.`);
    if (adminMode || user.role === 'admin') {
      navigate(redirectTo && redirectTo.startsWith('/admin') ? redirectTo : '/admin', { replace: true });
    } else {
      navigate(redirectTo || '/account', { replace: true });
    }
  };

  const onPasswordSubmit = async (values: LoginFormValues) => {
    setServerError('');
    try {
      const result = await login(values.email, values.password);
      if (result.requiresOtp && result.email) {
        setPendingOtp({
          email: result.email,
          purpose: 'verify_email',
          message: result.message,
        });
        toast.info(result.message || 'Verification code sent to your email.');
        return;
      }
      if (result.user) {
        if (adminMode && result.user.role !== 'admin') {
          await logout();
          setServerError('Administrator privileges are required to access the admin portal.');
          return;
        }
        finishLogin(result.user);
      }
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Invalid email or password.'));
    }
  };

  const handleRequestOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const trimmed = otpEmailInput.trim();
    if (!trimmed) {
      setServerError('Please enter your registered email address.');
      return;
    }
    setSendingOtp(true);
    try {
      const res = await requestOtp(trimmed, 'login');
      setPendingOtp({ email: res.email, purpose: 'login', message: res.message });
      toast.success(res.message);
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Could not send verification code.'));
    } finally {
      setSendingOtp(false);
    }
  };

  return (
    <div
      className={`flex min-h-[75vh] items-center justify-center px-4 py-12 ${
        adminMode ? 'min-h-screen bg-brand-primary-deep' : ''
      }`}
    >
      <div className="card-surface w-full max-w-md p-7 sm:p-8">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <BrandLogo heightClass="h-10" />
          </Link>
          {adminMode ? (
            <div className="mt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold-tint px-3 py-1 text-xs font-semibold text-brand-gold-dark">
                <ShieldCheck className="h-3.5 w-3.5" /> Protected Administrator Portal
              </span>
              <h1 className="mt-3 font-heading text-2xl font-bold text-brand-charcoal">Admin Sign In</h1>
              <p className="mt-1 text-xs text-brand-slate">
                Authorized Taj Scientific &amp; Surgical Pvt. Ltd. administrators only.
              </p>
            </div>
          ) : (
            <div className="mt-4">
              <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Customer Sign In</h1>
              <p className="mt-1 text-sm text-brand-slate">
                Sign in with your password or an Email OTP verification code.
              </p>
            </div>
          )}
        </div>

        {/* OTP Verification Step */}
        {pendingOtp ? (
          <OtpVerifyCard
            email={pendingOtp.email}
            purpose={pendingOtp.purpose}
            initialMessage={pendingOtp.message}
            onVerified={finishLogin}
            onBack={() => {
              setPendingOtp(null);
              setServerError('');
            }}
          />
        ) : (
          <>
            {/* Customer Login Method Tabs */}
            {!adminMode && (
              <div className="mt-5 grid grid-cols-2 rounded-md border border-brand-slate-light bg-brand-surface p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('password');
                    setServerError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded py-2 transition-colors ${
                    authTab === 'password'
                      ? 'bg-white text-brand-primary shadow-sm'
                      : 'text-brand-slate hover:text-brand-charcoal'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" /> Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('otp');
                    setServerError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded py-2 transition-colors ${
                    authTab === 'otp'
                      ? 'bg-white text-brand-primary shadow-sm'
                      : 'text-brand-slate hover:text-brand-charcoal'
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" /> Email OTP
                </button>
              </div>
            )}

            {serverError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{serverError}</span>
              </div>
            )}

            {adminMode || authTab === 'password' ? (
              <form onSubmit={handleSubmit(onPasswordSubmit)} className="mt-5 space-y-4" noValidate>
                <div>
                  <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      {...register('email')}
                      className="input-field pl-9"
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="login-password" className="text-xs font-semibold text-brand-charcoal">
                      Password
                    </label>
                    {!adminMode && (
                      <Link to="/forgot-password" className="text-xs font-medium text-brand-primary hover:underline">
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
                    <input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      {...register('password')}
                      className="input-field pl-9"
                    />
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
                  {isSubmitting ? 'Signing In...' : adminMode ? 'Sign In to Dashboard' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRequestOtpSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="otp-email" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
                    <input
                      id="otp-email"
                      type="email"
                      required
                      value={otpEmailInput}
                      onChange={(e) => setOtpEmailInput(e.target.value)}
                      placeholder="name@example.com"
                      className="input-field pl-9"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-brand-slate">
                    We will email you a one-time 6-digit verification code valid for 10 minutes.
                  </p>
                </div>

                <button type="submit" disabled={sendingOtp} className="btn-primary w-full py-2.5">
                  {sendingOtp ? 'Sending Verification Code...' : 'Send 6-Digit OTP Code'}
                </button>
              </form>
            )}
          </>
        )}

        {!adminMode ? (
          <p className="mt-6 text-center text-sm text-brand-slate">
            New to Taj Scientific &amp; Surgical?{' '}
            <Link to="/register" className="font-semibold text-brand-primary hover:underline">
              Create an account
            </Link>
          </p>
        ) : (
          <p className="mt-6 text-center text-xs text-brand-slate">
            <Link to="/" className="font-medium text-brand-primary hover:underline">
              &larr; Return to Storefront
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};
