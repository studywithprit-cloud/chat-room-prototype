import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("lobby.session"));
      if (saved?.user?.username && saved?.token) return saved;
    } catch { /* Continue in memory if storage is unavailable. */ }
    return {};
  });
  const {user, token} = session;
  const login = (user, token) => {
    setSession({user, token});
    try { localStorage.setItem("lobby.session", JSON.stringify({user, token})); }
    catch { /* This login lasts until reload. */ }
  };
  const logout = () => {
    setSession({});
    try {
      localStorage.removeItem("lobby.session");
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    } catch { /* Storage is blocked. */ }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
