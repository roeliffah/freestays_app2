import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const storedUser = localStorage.getItem('freestays_user');
    const token = localStorage.getItem('freestays_token');
    
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
        
        // Verify with backend
        const response = await axios.get(`${API}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        
        if (response.data?.user) {
          setUser(response.data.user);
          localStorage.setItem('freestays_user', JSON.stringify(response.data.user));
        }
      } catch (error) {
        console.log('Auth check failed:', error.message);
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
    localStorage.removeItem('freestays_token');
    localStorage.removeItem('freestays_user');
  };

  const hasValidPass = () => {
    if (!user) return false;
    const passType = user.pass_type;
    if (passType === 'one_time' || passType === 'annual') {
      if (passType === 'annual' && user.pass_expires_at) {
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

export default AuthContext;
