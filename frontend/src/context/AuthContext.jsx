import { createContext, useContext, useEffect, useState } from "react";
import * as authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On every page load, ask the server who is logged in (the cookie is invisible to JavaScript)
  useEffect(() => {
    let active = true;
    authService
      .getMe()
      .then((u) => active && setUser(u))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const value = {
    user,
    setUser,
    loading,
    isAdmin: user?.role === "admin",
    login: async (credentials) => setUser(await authService.login(credentials)),
    register: async (data) => setUser(await authService.register(data)),
    adminLogin: async (credentials) => setUser(await authService.adminLogin(credentials)),
    logout: async () => {
      try {
        await authService.logout();
      } finally {
        setUser(null);
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);