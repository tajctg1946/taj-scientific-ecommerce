import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { PasswordInput } from '../components/ui/PasswordInput';
import { extractErrorMessage } from '../utils/format';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setSuccessMsg(data.message);
      window.setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="card-surface w-full max-w-md p-7 sm:p-8">
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Set New Password</h1>
        <p className="mt-1.5 text-sm text-brand-slate">
          Enter your reset token and choose a new password for your account.
        </p>

        {successMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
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
            <label htmlFor="rp-token" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
              Reset Token
            </label>
            <input
              id="rp-token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your reset token"
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="rp-pass" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
              New Password
            </label>
            <PasswordInput
              id="rp-pass"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />
          </div>
          <div>
            <label htmlFor="rp-confirm" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
              Confirm New Password
            </label>
            <PasswordInput
              id="rp-confirm"
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter new password"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? 'Updating...' : 'Reset Password'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-brand-slate">
          <Link to="/login" className="font-medium text-brand-primary hover:underline">
            &larr; Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
