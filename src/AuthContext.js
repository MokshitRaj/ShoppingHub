import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService, clearToken, getToken, setToken } from './api';

/**
 * Global auth state backed by the backend API (JWT).
 * Browsers stay logged in across refreshes via the stored token.
 */
const AuthContext = createContext({ user: null, ready: false });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore session on mount if a token exists
  useEffect(() => {
    if (!getToken()) {
      setReady(true);
      return undefined;
    }
    let alive = true;
    authService
      .me()
      .then((data) => {
        if (alive) setUser(data.user);
      })
      .catch(() => {
        if (alive) clearToken(); // expired/invalid token
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const signIn = async (email, password) => {
    const data = await authService.login(email, password);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await authService.register(name, email, password);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signOut = () => {
    clearToken();
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, ready, signIn, register, signOut }),
    [user, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
