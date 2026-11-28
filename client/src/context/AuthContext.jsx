import { createContext, useContext, useMemo, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);
const TOKEN_KEY = 'portfolio_token';
const USER_KEY = 'portfolio_user';

function savedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(savedUser);

  function saveSession(data) {
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  async function signin(credentials) {
    const { data } = await api.post('/auth/signin', credentials);
    saveSession(data);
    return data.user;
  }

  async function signup(details) {
    const { data } = await api.post('/auth/signup', details);
    saveSession(data);
    return data.user;
  }

  async function signout() {
    try {
      await api.get('/auth/signout');
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
    }
  }

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token && user), isAdmin: user?.role === 'admin', signin, signup, signout }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
