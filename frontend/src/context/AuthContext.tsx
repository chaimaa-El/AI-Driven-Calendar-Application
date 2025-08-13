// frontend/src/context/AuthContext.tsx

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi } from '../api/authApi';
// Removed: import { useNavigate } from 'react-router-dom'; // No longer needed here

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean; // Indicates if the initial authentication check is still in progress
  login: (token: string) => void;
  logout: () => void;
  authError: string | null; // Added for login/register errors
  setAuthError: (error: string | null) => void; // Added to allow setting error from forms
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // isAuthenticated state, initialized based on token presence in localStorage
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!localStorage.getItem('token'));
  // isLoading indicates if the initial authentication check is complete
  const [isLoading, setIsLoading] = useState<boolean>(true); // Start as true

  const [authError, setAuthError] = useState<string | null>(null);

  // Effect to check authentication status on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        // In a real application, you would send this token to your backend
        // to validate it and fetch user details. For simplicity, we'll assume
        // a token's presence means 'authenticated' for now.
        // If you had an authApi.verifyToken() endpoint, you'd call it here.
        // try {
        //   await authApi.verifyToken(); // Example: call to backend to verify token
        //   setIsAuthenticated(true);
        // } catch (error) {
        //   console.error("Token validation failed:", error);
        //   localStorage.removeItem('token');
        //   setIsAuthenticated(false);
        // }
        setIsAuthenticated(true); // Assuming token presence means valid
      } else {
        setIsAuthenticated(false);
      }
      setIsLoading(false); // Authentication check is complete
    };

    checkAuthStatus();

    // Listen for changes in localStorage (e.g., from logout in another tab)
    const handleStorageChange = () => {
      checkAuthStatus();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []); // Empty dependency array means this runs once on mount

  const login = useCallback((token: string) => {
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
    setAuthError(null); // Clear any previous errors on successful login
    setIsLoading(false); // Login process finished
  }, []);

  const logout = useCallback(() => {
    authApi.logout(); // This function should remove the token from localStorage
    localStorage.removeItem('token'); // Ensure token is removed directly
    setIsAuthenticated(false);
    setAuthError(null); // Clear errors on logout
    // Redirection will be handled by the component calling logout (e.g., CalendarComponent)
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout, authError, setAuthError }}>
      {children}
    </AuthContext.Provider>
  );
};



// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
