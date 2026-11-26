import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { request } from './lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('token')) return setLoading(false);
    request('/auth/me').then(({ user: current }) => setUser(current)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(email, password) {
      const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      localStorage.setItem('token', data.token);
      setUser(data.user);
    },
    async register(payload) {
      const data = await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
      localStorage.setItem('token', data.token);
      setUser(data.user);
    },
    logout() { localStorage.removeItem('token'); setUser(null); }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
