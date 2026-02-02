import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const storedUser = localStorage.getItem('freestays_user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // Verify with backend
        const response = await authApi.getCurrentUser();
        if (response.data?.user) {
          setUser(response.data.user);
          localStorage.setItem('freestays_user', JSON.stringify(response.data.user));
        }
      } catch (error) {
        // Token invalid, clear storage
        localStorage.removeItem('freestays_token');
        localStorage.removeItem('freestays_user');
        setUser(null);
      }
    }
    setLoading(false);
  };

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('freestays_user', JSON.stringify(userData));
    if (token) {
      localStorage.setItem('freestays_token', token);
    }
  };

  const logout = () => {
    setUser(null);
    authApi.logout();
  };

  const hasValidPass = () => {
    if (!user) return false;
    if (user.pass_type === 'one_time' || user.pass_type === 'annual') {
      // Check expiry for annual pass
      if (user.pass_type === 'annual' && user.pass_expires_at) {
        const expiresAt = new Date(user.pass_expires_at);
        if (expiresAt < new Date()) {
          return false;
        }
      }
      return true;
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkAuth, hasValidPass }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
