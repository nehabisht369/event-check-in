import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing auth state in localStorage
    const isAuth = authService.isAuthenticated();
    const currentUser = authService.getCurrentUser();
    
    if (isAuth && currentUser) {
      setIsAuthenticated(true);
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role = 'organizer') => {
    try {
      // Clear any existing auth data first
      authService.logout();

      // Role-based authentication
      if (role === 'organizer') {
        // Use backend API for organizer login
        const response = await authService.login(email, password);
        
        if (response.success) {
          setIsAuthenticated(true);
          setUser(response.organizer);
          return { success: true, user: response.organizer };
        } else {
          throw new Error(response.error || 'Login failed');
        }
      } else if (role === 'participant') {
        // Keep demo authentication for participant (can be updated later)
        if (email === 'participant@event.com' && password === 'password123') {
          const participant = {
            id: '2',
            email,
            name: 'Event Participant',
            role: 'participant'
          };
          
          localStorage.setItem('event_participant_token', 'demo-participant-token-' + Date.now());
          localStorage.setItem('event_participant_data', JSON.stringify(participant));
          
          setIsAuthenticated(true);
          setUser(participant);
          return { success: true, user: participant };
        } else {
          throw new Error('Invalid participant credentials');
        }
      } else {
        throw new Error('Invalid role selected');
      }
    } catch (error) {
      return { success: false, error: error.message || error.error || 'Login failed' };
    }
  };

  const logout = () => {
    authService.logout();
    localStorage.removeItem('event_participant_token');
    localStorage.removeItem('event_participant_data');
    setIsAuthenticated(false);
    setUser(null);
  };

  // Helper function to check if user has specific role
  const hasRole = (requiredRole) => {
    return user?.role === requiredRole;
  };

  // Helper function to check if user is organizer
  const isOrganizer = () => {
    return user?.role === 'organizer';
  };

  // Helper function to check if user is participant
  const isParticipant = () => {
    return user?.role === 'participant';
  };

  const value = {
    isAuthenticated,
    user,
    loading,
    login,
    logout,
    hasRole,
    isOrganizer,
    isParticipant
  };

  return (
    <AuthContext.Provider value={value}>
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