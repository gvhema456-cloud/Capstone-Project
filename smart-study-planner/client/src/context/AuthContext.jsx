import React from 'react';
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('studyflow_token'));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('studyflow_user')); } catch { return null; } });
  const login = (data) => { localStorage.setItem('studyflow_token', data.token); localStorage.setItem('studyflow_user', JSON.stringify(data.user)); setToken(data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('studyflow_token'); localStorage.removeItem('studyflow_user'); setToken(null); setUser(null); };
  return <AuthContext.Provider value={{ token, user, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
