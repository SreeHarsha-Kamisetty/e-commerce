import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { AuthAPI } from "../api/endpoints";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(!!token);

  const refresh = useCallback(async () => {
    if (!token) {
      setCustomer(null);
      return;
    }
    try {
      const me = await AuthAPI.me();
      setCustomer(me);
    } catch {
      setCustomer(null);
    }
  }, [token]);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!token) {
        setCustomer(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const me = await AuthAPI.me();
        if (alive) setCustomer(me);
      } catch {
        if (alive) setCustomer(null);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [token]);

  const login = async creds => {
    const res = await AuthAPI.login(creds);
    localStorage.setItem("access_token", res.access_token);
    setToken(res.access_token);
    return res;
  };

  const signup = async body => {
    const res = await AuthAPI.signup(body);
    localStorage.setItem("access_token", res.access_token);
    setToken(res.access_token);
    return res;
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setToken(null);
    setCustomer(null);
  };

  return (
    <AuthContext.Provider value={{ token, customer, loading, login, signup, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
