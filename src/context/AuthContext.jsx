import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { api } from "../shared/services/api";

export const AuthContext = createContext({});

function lerUsuarioSalvo() {
  const storedUser = localStorage.getItem('ecoCicloUser');
  if (!storedUser) return null;
  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem('ecoCicloUser');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(lerUsuarioSalvo);
  const loading = false;

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get("/api/usuarios/me");
      if (response.data) {
        setUser(response.data);
        localStorage.setItem("ecoCicloUser", JSON.stringify(response.data));
        return response.data;
      }
    } catch (error) {
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        setUser(null);
        localStorage.removeItem("ecoCicloUser");
        localStorage.removeItem("ecoCicloToken");
      }
    }

    return null;
  }, []);

  useEffect(() => {
    if (localStorage.getItem("ecoCicloToken") && localStorage.getItem("ecoCicloUser")) {
      Promise.resolve().then(refreshUser);
    }
  }, [refreshUser]);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('ecoCicloUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ecoCicloUser');
    localStorage.removeItem('ecoCicloToken');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
