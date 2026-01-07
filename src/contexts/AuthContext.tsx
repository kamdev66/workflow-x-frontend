import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, User, UserRole } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  hasRole: (role: UserRole | UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);   // 👈 add this
    try {
      const response = await api.getProfile();
      console.log('resss', response);
      if (response.data) {
        console.log('first');
        setUser(response.data);
      } else {
        console.log('second');
        setUser(null);
      }
    } catch {
      console.log('third');
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile(); // fetch user from cookie on mount
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await api.login(email, password);
      console.log('responseresponse', response);
      if (response.success && response.data) {
        setUser(response.data);
        return { success: true };
      }
      return { success: false, error: response.error || response.message || 'Login failed' };
    } catch (error) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      navigate('/login', { replace: true });
    }
  };

  const hasRole = (role: UserRole | UserRole[]) => {
    if (!user) return false;
    if (Array.isArray(role)) return role.includes(user.role);
    return user.role === role;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
