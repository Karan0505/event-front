import { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
import api from '../api';

const AuthContext = createContext();
let currentUserRequest = null;

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => api.hasValidToken());

  // On mount, check if token exists and fetch user
  useEffect(() => {
    if (!loading) {
      return;
    }

    if (!currentUserRequest) {
      currentUserRequest = api.getMe().finally(() => {
        currentUserRequest = null;
      });
    }

    currentUserRequest
      .then((userData) => {
        setUser(userData);
      })
      .catch(() => {
        api.clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [loading]);

  const login = useCallback(async (email, password) => {
    try {
      const data = await api.login(email, password);
      api.setToken(data.token);
      setUser({ _id: data._id, name: data.name, email: data.email, role: data.role });
      return { success: true, role: data.role };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }, []);

  const signup = useCallback(async (name, email, password, role) => {
    try {
      const data = await api.signup(name, email, password, role);
      api.setToken(data.token);
      setUser({ _id: data._id, name: data.name, email: data.email, role: data.role });
      return { success: true, role: data.role };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    api.clearToken();
  }, []);

  const contextValue = useMemo(() => ({
    user,
    loading,
    login,
    signup,
    logout
  }), [user, loading, login, signup, logout]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
