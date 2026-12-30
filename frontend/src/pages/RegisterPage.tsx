import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { PasswordInput } from '../components/ui/PasswordInput';
import { OtpVerifyCard } from '../components/auth/OtpVerifyCard';
import { extractErrorMessage } from '../utils/format';

const bdPhoneRegex = /^(\+?8801|01)[3-9]\d{8}$/;

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    email: z.string().trim().email('Please enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .refine((v) => bdPhoneRegex.test(v.replace(/[\s-]/g, '')), {
        message: 'Enter a valid Bangladesh phone number (e.g., +88017XXXXXXXX or 017XXXXXXXX).',
      }),
    password: z.string().min(8, 'Password must be at least 8 characters long.').max(128),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: 'Please agree to the Terms & Conditions and Privacy Policy to continue.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { register: registerAccount } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [pendingOtp, setPendingOtp] = useState<{ email: string; message?: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    try {
      const result = await registerAccount({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });

      if (result.requiresOtp && result.email) {
        setPendingOtp({ email: result.email, message: result.message });
        toast.info(result.message || 'Please enter the 6-digit code sent to your email.');
        return;
      }

      toast.success('Customer account created successfully.');
      navigate('/account', { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Registration failed. Please check your details.'));
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="card-surface w-full max-w-md p-7 sm:p-8">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <BrandLogo heightClass="h-16 sm:h-[72px]" />
          </Link>
          <h1 className="mt-4 font-heading text-2xl font-bold text-brand-charcoal">
            {pendingOtp ? 'Verify Your Email' : 'Create Customer Account'}
          </h1>
          <p className="mt-1 text-sm text-brand-slate">
            {pendingOtp
              ? 'Complete email OTP verification to activate your customer account.'
              : 'Register to place orders, save delivery addresses, and track order statuses.'}
          </p>
        </div>

        {pendingOtp ? (
          <OtpVerifyCard
            email={pendingOtp.email}
            purpose="verify_email"
            initialMessage={pendingOtp.message}
            onVerified={(user) => {
              toast.success(`Welcome, ${user.name}! Your account is verified.`);
              navigate('/account', { replace: true });
            }}
            onBack={() => setPendingOtp(null)}
          />
        ) : (
          <>
            {serverError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input id="reg-name" type="text" placeholder="Your full name" {...register('name')} className="input-field" />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input id="reg-email" type="email" placeholder="you@example.com" {...register('email')} className="input-field" />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Bangladesh Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  placeholder="+88017XXXXXXXX or 017XXXXXXXX"
                  {...register('phone')}
                  className="input-field"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
              </div>

              <div>
                <label htmlFor="reg-pass" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Password <span className="text-red-500">*</span>
                </label>
                <PasswordInput
                  id="reg-pass"
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  {...register('password')}
                />
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <PasswordInput
                  id="reg-confirm"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
              </div>

              <div className="rounded-md border border-brand-slate-light/90 bg-brand-surface/70 p-3.5">
                <label htmlFor="reg-terms" className="flex cursor-pointer items-start gap-2.5">
                  <input
                    id="reg-terms"
                    type="checkbox"
                    {...register('acceptTerms')}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-brand-slate-light accent-brand-primary focus:ring-2 focus:ring-brand-primary/30"
                  />
                  <span className="text-xs leading-relaxed text-brand-body">
                    I agree to the{' '}
                    <Link
                      to="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand-primary underline-offset-2 hover:underline"
                    >
                      Terms &amp; Conditions
                    </Link>{' '}
                    and{' '}
                    <Link
                      to="/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand-primary underline-offset-2 hover:underline"
                    >
                      Privacy Policy
                    </Link>{' '}
                    of Taj Scientific &amp; Surgical Pvt. Ltd. <span className="text-red-500">*</span>
                  </span>
                </label>
                {errors.acceptTerms && (
                  <p className="mt-1.5 pl-6 text-xs text-red-600">{errors.acceptTerms.message}</p>
                )}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
                {isSubmitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-brand-slate">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
