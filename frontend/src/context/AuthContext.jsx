
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { authEndpoints, setAuthToken } from "../api/axios.js";

const AuthContext = createContext(null);

const TOKEN_KEY = "pulseboard_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_KEY)
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // --------------------------------------------------
  // Synchronize Axios Authorization Header
  // --------------------------------------------------

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  // --------------------------------------------------
  // Handle Unauthorized Requests
  // --------------------------------------------------

  useEffect(() => {
    function handleUnauthorized() {
      localStorage.removeItem(TOKEN_KEY);
      setAuthToken(null);
      setToken(null);
      setUser(null);
    }

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    return () =>
      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
  }, []);

  // --------------------------------------------------
  // Restore User Session
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const res = await authEndpoints.me();

        if (!cancelled) {
          setUser(res.data);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setAuthToken(null);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // --------------------------------------------------
  // Persist Authentication Session
  // --------------------------------------------------

  const persistSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.access_token);

    setAuthToken(data.access_token);
    setToken(data.access_token);
    setUser(data.user);
  }, []);

  // --------------------------------------------------
  // Login
  // --------------------------------------------------

  const login = useCallback(
    async (email, password) => {
      const res = await authEndpoints.login({
        email,
        password,
      });

      persistSession(res.data);

      return res.data.user;
    },
    [persistSession]
  );

  // --------------------------------------------------
  // Signup - USER Role Only
  // --------------------------------------------------

  const signup = useCallback(
    async (name, email, password) => {
      const res = await authEndpoints.signup({
        name,
        email,
        password,
      });

      persistSession(res.data);

      return res.data.user;
    },
    [persistSession]
  );

  // --------------------------------------------------
  // Logout
  // --------------------------------------------------

  const logout = useCallback(async () => {
    try {
      await authEndpoints.logout();
    } catch {
      // Clear local session even if the API is unavailable.
    } finally {
      localStorage.removeItem(TOKEN_KEY);

      setAuthToken(null);
      setToken(null);
      setUser(null);
    }
  }, []);

  // --------------------------------------------------
  // Authentication Context
  // --------------------------------------------------

  const value = {
    token,
    user,
    isAuthenticated: !!user,
    isAdmin: user?.role === "ADMIN",
    loading,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// --------------------------------------------------
// Custom Authentication Hook
// --------------------------------------------------

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return ctx;
}
