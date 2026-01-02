import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { apiClient } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  token: string | null;
  user: { username: string } | null; // Simple user object for now
  login: (token: string) => void;
  logout: () => void;
  register: (username: string, password: string) => Promise<boolean>;
  isAuthenticated: boolean;
  loading: boolean; // For initial auth state check
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!token);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  // On mount, try to fetch user details if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const response = await apiClient.get('/users/me/', {
            headers: { Authorization: `Bearer ${token}` },
          });
          setUser(response.data);
          setIsAuthenticated(true);
        } catch (error) {
          console.error('Failed to fetch user data:', error);
          logout(); // Invalid token, log out
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = (newToken: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setIsAuthenticated(true);
    // User data will be fetched by useEffect
    navigate('/'); // Redirect to home after login
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    navigate('/login'); // Redirect to login after logout
  };

  const register = async (username: string, password: string): Promise<boolean> => {
    try {
      await apiClient.post('/register/', { username, password });
      alert('Registration successful! Please log in.');
      navigate('/login');
      return true;
    } catch (error) {
      console.error('Registration failed:', error);
      alert('Registration failed. Username might be taken or other error.');
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, register, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
