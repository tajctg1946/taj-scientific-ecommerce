import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { extractErrorMessage } from '../utils/format';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [devToken, setDevToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    setDevToken('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
      if (data.devResetToken) setDevToken(data.devResetToken);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="card-surface w-full max-w-md p-7 sm:p-8">
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Reset Your Password</h1>
        <p className="mt-1.5 text-sm text-brand-slate">
          Enter your registered email address to request a password reset token.
        </p>

        {message && (
          <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p>{message}</p>
            </div>
            {devToken && (
              <div className="mt-3 rounded border border-emerald-300 bg-white p-2.5 text-brand-charcoal">
                <p className="font-semibold">Development Reset Token:</p>
                <p className="mt-1 break-all font-mono text-[11px]">{devToken}</p>
                <Link
                  to={`/reset-password?token=${encodeURIComponent(devToken)}`}
                  className="mt-2 inline-block font-semibold text-brand-primary hover:underline"
                >
                  Continue to Reset Password &rarr;
                </Link>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="fp-email" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? 'Submitting...' : 'Request Password Reset'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-brand-slate">
          <Link to="/login" className="font-medium text-brand-primary hover:underline">
            &larr; Back to Sign In
          </Link>
          <Link to="/reset-password" className="font-medium text-brand-primary hover:underline">
            Have a reset token?
          </Link>
        </div>
      </div>
    </div>
  );
};
