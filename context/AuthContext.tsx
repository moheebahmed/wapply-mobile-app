import * as SecureStore from 'expo-secure-store';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  token: string | null;
  user: any | null;
  isLoading: boolean;
  setToken: (token: string | null) => void;
  setUser: (user: any | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUserState] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load the token and user from SecureStore when the app starts
  useEffect(() => {
    async function loadAuth() {
      try {
        const storedToken = await SecureStore.getItemAsync('auth_token');
        const storedUser = await SecureStore.getItemAsync('auth_user');

        if (storedToken) {
          setTokenState(storedToken);
        }
        if (storedUser) {
          setUserState(JSON.parse(storedUser));
        }
      } catch (e) {
       
      } finally {
        setIsLoading(false);
      }
    }

    loadAuth();
  }, []);

  const setToken = (t: string | null) => {
    setTokenState(t);
  };

  const setUser = (u: any | null) => {
    setUserState(u);
  };

  return (
    <AuthContext.Provider value={{ token, user, isLoading, setToken, setUser }}>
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