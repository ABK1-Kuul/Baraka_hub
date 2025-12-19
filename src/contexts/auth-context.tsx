'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from '@/navigation';
import { 
  getUser, 
  setUser, 
  clearAuthTokens, 
  getAccessToken, 
  isAuthenticated,
  type AuthResponse 
} from '@/lib/auth';

interface AuthContextType {
  user: AuthResponse['user'] | null;
  subscription: AuthResponse['subscription'] | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (authResponse: AuthResponse) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Initialize with user from localStorage immediately (synchronous)
  const [user, setUserState] = useState<AuthResponse['user'] | null>(() => {
    if (typeof window !== 'undefined') {
      return getUser();
    }
    return null;
  });
  const [subscription, setSubscription] = useState<AuthResponse['subscription'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      const token = getAccessToken();
      const storedUser = getUser();
      
      if (storedUser && token && isAuthenticated()) {
        // User already loaded from localStorage, verify with backend
        try {
          // Verify token is still valid by fetching user data from backend
          const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
          const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const userData = await response.json();
            // Ensure user data has the correct structure
            if (userData && userData.id) {
              setUserState(userData);
              setUser(userData);
              await fetchSubscription();
            } else {
              // Invalid user data, clear
              setUserState(null);
              setSubscription(null);
              clearAuthTokens();
            }
          } else {
            // Token invalid, clear everything
            setUserState(null);
            setSubscription(null);
            clearAuthTokens();
          }
        } catch (error) {
          console.error('Failed to verify auth:', error);
          // On error, keep user from localStorage but mark as potentially stale
          // Don't clear - let user continue with cached data
        }
      } else {
        // No stored user or token, clear everything
        setUserState(null);
        setSubscription(null);
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const fetchSubscription = async () => {
    try {
      const token = getAccessToken();
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/subscriptions/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const subData = await response.json();
        setSubscription({
          tier: subData.tier,
          status: subData.status,
        });
      }
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    }
  };

  const login = (authResponse: AuthResponse) => {
    // Immediately update state - this triggers header update
    setUserState(authResponse.user);
    setSubscription(authResponse.subscription || null);
    setUser(authResponse.user);
    // Set loading to false to ensure header shows user menu immediately
    setIsLoading(false);
  };

  const logout = () => {
    setUserState(null);
    setSubscription(null);
    clearAuthTokens();
    router.push('/');
  };

  const refreshUser = async () => {
    try {
      const token = getAccessToken();
      if (!token) {
        setUserState(null);
        setSubscription(null);
        return;
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        // Ensure user data has the correct structure
        if (userData && userData.id) {
          setUserState(userData);
          setUser(userData);
          await fetchSubscription();
        } else {
          // Invalid user data
          setUserState(null);
          setSubscription(null);
          clearAuthTokens();
        }
      } else {
        // Token invalid
        setUserState(null);
        setSubscription(null);
        clearAuthTokens();
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
      // Don't logout on network errors, just keep cached data
      // Only clear if it's an auth error
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        subscription,
        isAuthenticated: !!user && isAuthenticated(),
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

