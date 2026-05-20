import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import API from "../api/client.js";
import { User, AuthState } from "../types.js";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  dbMode: string;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: "admin" | "user") => Promise<void>;
  logout: () => Promise<void>;
  checkHealth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem("secure_task_token"),
    loading: true,
    dbMode: "Determine Connection state...",
  });

  const checkHealth = async () => {
    try {
      const response = await API.get("/health");
      if (response.data && response.data.database) {
        setState((prev) => ({ ...prev, dbMode: response.data.database }));
      }
    } catch (err) {
      console.warn("Failed health inquiry:", err);
      setState((prev) => ({ ...prev, dbMode: "Isolated In-Memory Store (Fallback/Preview Activated)" }));
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      await checkHealth();

      const cachedToken = localStorage.getItem("secure_task_token");
      if (!cachedToken) {
        setState((prev) => ({ ...prev, loading: false }));
        return;
      }

      try {
        const profileRes = await API.get("/auth/me");
        if (profileRes.data && profileRes.data.data && profileRes.data.data.user) {
          setState((prev) => ({
            ...prev,
            user: profileRes.data.data.user,
            token: cachedToken,
            loading: false,
          }));
        } else {
          throw new Error("Malformed profile payload");
        }
      } catch (error) {
        console.warn("Expired or corrupt token. Purging cache.");
        localStorage.removeItem("secure_task_token");
        setState((prev) => ({ ...prev, token: null, user: null, loading: false }));
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    // Dispatch network request
    const response = await API.post("/auth/login", { email, password });
    const { token, data } = response.data;

    // Cache tokens natively
    localStorage.setItem("secure_task_token", token);

    setState((prev) => ({
      ...prev,
      token,
      user: data.user,
    }));

    await checkHealth();
  };

  const register = async (name: string, email: string, password: string, role: "admin" | "user") => {
    // Dispatch network request
    const response = await API.post("/auth/register", { name, email, password, role });
    const { token, data } = response.data;

    // Cache tokens natively
    localStorage.setItem("secure_task_token", token);

    setState((prev) => ({
      ...prev,
      token,
      user: data.user,
    }));

    await checkHealth();
  };

  const logout = async () => {
    try {
      // Graceful server notifications
      await API.post("/auth/logout");
    } catch {
      // Failover safely on client if offline
    } finally {
      localStorage.removeItem("secure_task_token");
      setState((prev) => ({
        ...prev,
        token: null,
        user: null,
      }));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        token: state.token,
        loading: state.loading,
        dbMode: state.dbMode,
        login,
        register,
        logout,
        checkHealth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be mounted inside an AuthProvider wrapper.");
  }
  return context;
};
