import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import jwt_decode from 'jwt-decode';
import api from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Check if user is logged in on initial load
  useEffect(() => {
    const checkLoggedIn = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          // Check if token is expired
          const decoded = jwt_decode(token);
          const currentTime = Date.now() / 1000;
          
          if (decoded.exp < currentTime) {
            // Token expired
            localStorage.removeItem('token');
            setUser(null);
            setIsAuthenticated(false);
          } else {
            // Set auth token header
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            // Get current user
            const res = await api.get('/api/auth/me');
            setUser(res.data.data.user);
            setIsAuthenticated(true);
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkLoggedIn();
  }, []);

  // Register user
  const register = async (userData) => {
    try {
      const res = await api.post('/api/auth/register', userData);
      const { token } = res.data.data;
      
      // Set token to localStorage
      localStorage.setItem('token', token);
      
      // Set auth token header
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Decode token to get user data
      const decoded = jwt_decode(token);
      setUser(decoded);
      setIsAuthenticated(true);
      
      toast.success('Registration successful!');
      navigate('/user');
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      throw error;
    }
  };

  // Login user
  const login = async (userData) => {
    try {
      const res = await api.post('/api/auth/login', userData);
      const { token } = res.data.data;
      
      // Set token to localStorage
      localStorage.setItem('token', token);
      
      // Set auth token header
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Get current user
      const userRes = await api.get('/api/auth/me');
      setUser(userRes.data.data.user);
      setIsAuthenticated(true);
      
      toast.success('Login successful!');
      
      // Redirect based on role
      if (userRes.data.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/user');
      }
      
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      throw error;
    }
  };

  // Logout user
  const logout = () => {
    // Remove token from localStorage
    localStorage.removeItem('token');
    
    // Remove auth header
    delete api.defaults.headers.common['Authorization'];
    
    // Reset state
    setUser(null);
    setIsAuthenticated(false);
    
    toast.info('Logged out successfully');
    navigate('/');
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      const res = await api.put('/api/users/profile', userData);
      setUser(res.data.data.user);
      toast.success('Profile updated successfully');
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      throw error;
    }
  };

  // Update wallet balance
  const updateWallet = (newBalance) => {
    setUser(prevUser => ({
      ...prevUser,
      wallet: newBalance
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        register,
        login,
        logout,
        updateProfile,
        updateWallet
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};