import { createContext, useContext, useState, useCallback, useMemo } from "react";
import { clearTokenCache } from "../api/axios";

const AuthContext = createContext(null);

const ADMIN_ROLES = ["superuser", "admin"];
const AGENT_ROLES = [...ADMIN_ROLES, "agent"];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback((userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    clearTokenCache();
    setUser(null);
  }, []);

  const can = useMemo(() => ({
    manageUsers: ADMIN_ROLES.includes(user?.role),
    assignTickets: AGENT_ROLES.includes(user?.role),
    deleteTickets: ADMIN_ROLES.includes(user?.role),
    updateTickets: AGENT_ROLES.includes(user?.role),
    sendInternal: AGENT_ROLES.includes(user?.role),
    viewAllTickets: AGENT_ROLES.includes(user?.role),
  }), [user?.role]);

  const value = useMemo(() => ({ user, login, logout, can }), [user, login, logout, can]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}