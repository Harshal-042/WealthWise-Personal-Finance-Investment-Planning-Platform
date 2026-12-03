import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAuthToken, setUnauthorizedHandler } from '../services/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface DemoCredentialsInfo {
  email: string;
  temporaryPassword: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  lastDemoCredentials: DemoCredentialsInfo | null;
  loginWithCredentials: (email: string, password: string) => Promise<AuthUser>;
  registerAccount: (name: string, email: string, password: string) => Promise<AuthUser>;
  claimAdminAccount: (
    name: string,
    email: string,
    password: string,
    passcode?: string
  ) => Promise<AuthUser>;
  launchDemoUserSession: () => Promise<{ user: AuthUser; demoCredentials: DemoCredentialsInfo }>;
  refreshUser: (updated: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [lastDemoCredentials, setLastDemoCredentials] = useState<DemoCredentialsInfo | null>(null);

  const logout = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const applySession = useCallback((nextToken: string, nextUser: AuthUser) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const loginWithCredentials = useCallback(
    async (email: string, password: string) => {
      const res = await api.post('/auth/login', { email, password });
      return applySession(res.data.token, res.data.user);
    },
    [applySession]
  );

  const registerAccount = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.post('/auth/register', { name, email, password });
      return applySession(res.data.token, res.data.user);
    },
    [applySession]
  );

  const claimAdminAccount = useCallback(
    async (name: string, email: string, password: string, passcode?: string) => {
      const res = await api.post('/auth/admin-claim', { name, email, password, passcode });
      return applySession(res.data.token, res.data.user);
    },
    [applySession]
  );

  const launchDemoUserSession = useCallback(async () => {
    const res = await api.post('/auth/demo-user');
    const nextUser = applySession(res.data.token, res.data.user);
    const creds: DemoCredentialsInfo = res.data.demoCredentials;
    setLastDemoCredentials(creds);
    return { user: nextUser, demoCredentials: creds };
  }, [applySession]);

  const refreshUser = useCallback((updated: AuthUser) => {
    setUser(updated);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        lastDemoCredentials,
        loginWithCredentials,
        registerAccount,
        claimAdminAccount,
        launchDemoUserSession,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
