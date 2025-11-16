import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/axios';
import { clearSessionCookies } from '../utils/cookies';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      
      setLoading(false);
      
      const response = await api.get('/auth/check-auth/');
      
      if (response.data.authenticated) {
        setUser(response.data.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
        clearSessionCookies();
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setUser(null);
      setIsAuthenticated(false);
      if (error.response?.status === 401) {
        clearSessionCookies();
      }
    } finally {
      setLoading(false);
      setAuthChecked(true);
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register/', userData);
      
      // Set user data from session authentication
      setUser(response.data.user);
      setIsAuthenticated(true);
      
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data || { error: 'Registration failed' }
      };
    }
  };

  const login = async (credentials) => {
    try {
      const response = await api.post('/auth/login/', credentials);
      
      // Set user data from session authentication
      setUser(response.data.user);
      setIsAuthenticated(true);
      
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data || { error: 'Login failed' }
      };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout/');
      
      
      setUser(null);
      setIsAuthenticated(false);
      
      
      clearSessionCookies();
      
      return { success: true };
    } catch (error) {
      // Even if backend fails, ensure frontend state is cleared
      setUser(null);
      setIsAuthenticated(false);
      clearSessionCookies();
      return { success: true };
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    authChecked,
    register,
    login,
    logout,
    checkAuthStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
