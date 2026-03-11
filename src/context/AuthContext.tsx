'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { AuthUser, UserProfile } from '@/types/backend';
import { authService } from '@/services/auth.service';

// ─── Types ───────────────────────────────────────────────────────────────────

/**
 * Runtime user state — use AuthUser right after login (from data.user),
 * upgrade to UserProfile after /auth/me resolves.
 */
type RuntimeUser = AuthUser | UserProfile;

interface AuthState {
  user: RuntimeUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextValue extends AuthState {
  /** Call after successful login with the data.token and data.user from /api/auth/login */
  setAuth: (token: string, user: AuthUser) => void;
  logout: () => void;
  /** Re-fetches /auth/me to get fresh UserProfile */
  refreshUser: () => Promise<void>;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const TOKEN_KEY = 'phy_token';
const USER_KEY = 'phy_user';

/** Write token to both localStorage (for JS reads) and a cookie (for middleware reads). */
function persistToken(token: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  // Secure cookie for middleware; SameSite=Lax works with Next.js
  const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds
  document.cookie = `${TOKEN_KEY}=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

/** Remove token from both localStorage and cookie. */
function clearToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = `${TOKEN_KEY}=; path=/; max-age=0`;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const raw = localStorage.getItem(USER_KEY);
      if (token && raw) {
        const user: RuntimeUser = JSON.parse(raw);
        // Re-sync cookie in case it expired (browser restart etc.)
        persistToken(token);
        setState({ user, token, isLoading: false, isAuthenticated: true });
        return;
      }
    } catch {
      clearToken();
    }
    setState((s) => ({ ...s, isLoading: false }));
  }, []);

  const setAuth = useCallback((token: string, user: AuthUser) => {
    persistToken(token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setState({ user, token, isLoading: false, isAuthenticated: true });
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setState({ user: null, token: null, isLoading: false, isAuthenticated: false });
    window.location.href = '/login';
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authService.getMe();
      if (res.success && res.data) {
        const token = localStorage.getItem(TOKEN_KEY) || '';
        localStorage.setItem(USER_KEY, JSON.stringify(res.data));
        setState((s) => ({ ...s, user: res.data, token }));
      }
    } catch {
      // Axios interceptor handles 401 → redirect. Other errors are silent.
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, setAuth, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

// ─── Typed helpers ───────────────────────────────────────────────────────────

/** Display name: prefers "firstName lastName", falls back to email */
export function getUserDisplayName(user: RuntimeUser | null): string {
  if (!user) return '';
  return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;
}

/** Role check helper */
export function isAdmin(user: RuntimeUser | null): boolean {
  return user?.role === 'admin';
}
