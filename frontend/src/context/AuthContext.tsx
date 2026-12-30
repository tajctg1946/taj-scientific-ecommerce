import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getStoredToken, setStoredToken } from '../services/api';
import type { User } from '../types';

export interface AuthActionResult {
  user?: User;
  requiresOtp?: boolean;
  email?: string;
  expiryMinutes?: number;
  message?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  register: (payload: { name: string; email: string; phone: string; password: string }) => Promise<AuthActionResult>;
  requestOtp: (email: string, purpose?: 'login' | 'verify_email') => Promise<{ email: string; expiryMinutes: number; message: string }>;
  verifyOtp: (email: string, otp: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        if (getStoredToken()) {
          const { data } = await api.get('/auth/me');
          if (active) setUser(data.user || null);
        } else {
          const { data } = await api.get('/auth/me');
          if (active) setUser(data.user || null);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.requiresOtp) {
      return {
        requiresOtp: true,
        email: data.email || email,
        expiryMinutes: data.expiryMinutes || 10,
        message: data.message,
      };
    }
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return { user: data.user as User, requiresOtp: false, message: data.message };
  }, []);

  const register = useCallback(
    async (payload: { name: string; email: string; phone: string; password: string }): Promise<AuthActionResult> => {
      const { data } = await api.post('/auth/register', payload);
      if (data.requiresOtp) {
        return {
          requiresOtp: true,
          email: data.email || payload.email,
          expiryMinutes: data.expiryMinutes || 10,
          message: data.message,
        };
      }
      if (data.token) setStoredToken(data.token);
      setUser(data.user);
      return { user: data.user as User, requiresOtp: false, message: data.message };
    },
    []
  );

  const requestOtp = useCallback(async (email: string, purpose: 'login' | 'verify_email' = 'login') => {
    const { data } = await api.post('/auth/otp/request', { email, purpose });
    return {
      email: data.email || email,
      expiryMinutes: data.expiryMinutes || 10,
      message: data.message || 'Verification code sent.',
    };
  }, []);

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    const { data } = await api.post('/auth/otp/verify', { email, otp });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user as User;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        requestOtp,
        verifyOtp,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
