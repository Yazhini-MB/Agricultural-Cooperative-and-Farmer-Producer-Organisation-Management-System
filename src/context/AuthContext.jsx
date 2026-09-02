import React, { createContext, useContext, useState, useEffect } from "react";
import { getToken, setToken as saveToken, removeToken, isTokenValid } from "../utils/token";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setTokenState] = useState(() => getToken());

  const isAuthenticated = !!token && isTokenValid(token);

  useEffect(() => {
    if (token && !isTokenValid(token)) {
      removeToken();
      setTokenState(null);
    }
  }, [token]);

  const login = (newToken) => {
    saveToken(newToken);
    setTokenState(newToken);
  };

  const logout = () => {
    removeToken();
    setTokenState(null);
  };

  return (
    <AuthContext.Provider value={{ token, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
