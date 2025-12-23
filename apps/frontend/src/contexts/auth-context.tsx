'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  getUser,
  setUser,
  clearAuthTokens,
  getAccessToken,
  isAuthenticated,
  type AuthResponse,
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
        try {
          const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
          const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const userData = await response.json();
            if (userData && userData.id) {
              setUserState(userData);
              setUser(userData);
              await fetchSubscription();
            } else {
              setUserState(null);
              setSubscription(null);
              clearAuthTokens();
            }
          } else {
            setUserState(null);
            setSubscription(null);
            clearAuthTokens();
          }
        } catch (error) {
          console.error('Failed to verify auth:', error);
        }
      } else {
        setUserState(null);
        setSubscription(null);
      }
      setIsLoading(false);
    };

    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSubscription = async () => {
    try {
      const token = getAccessToken();
      if (!token) return;

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/subscriptions/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const text = await response.text();
        const subData = text ? JSON.parse(text) : null;
        if (subData) {
          setSubscription({
            tier: subData.tier,
            status: subData.status,
          });
        } else {
          setSubscription(null);
        }
      }
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    }
  };

  const login = (authResponse: AuthResponse) => {
    setUserState(authResponse.user);
    setSubscription(authResponse.subscription || null);
    setUser(authResponse.user);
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
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        if (userData && userData.id) {
          setUserState(userData);
          setUser(userData);
          await fetchSubscription();
        } else {
          setUserState(null);
          setSubscription(null);
          clearAuthTokens();
        }
      } else {
        setUserState(null);
        setSubscription(null);
        clearAuthTokens();
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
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


