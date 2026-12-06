import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { DisabilityType } from '../types';

interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'artist' | 'buyer';
  disabilityType: DisabilityType;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; role: 'artist' | 'buyer'; disabilityType: DisabilityType }) => Promise<void>;
  signInWithGoogle: (role: 'artist' | 'buyer', disability: DisabilityType) => Promise<void>;
  signInWithGithub: (role: 'artist' | 'buyer', disability: DisabilityType) => Promise<void>;
  updateProfile: (data: { disabilityType?: DisabilityType; displayName?: string; bio?: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async (token: string) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        localStorage.removeItem('arthand_token');
        setUser(null);
      }
    } catch (err) {
      console.error("Auth fetch error:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('arthand_token');
    if (token) {
      fetchMe(token);
    } else {
      setLoading(false);
    }
  }, [fetchMe]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Erreur de connexion');
    }

    localStorage.setItem('arthand_token', data.token);
    setUser(data.user);
  }, []);

  const register = useCallback(async (userData: { email: string; password: string; role: 'artist' | 'buyer'; disabilityType: DisabilityType }) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Erreur d\'inscription');
    }

    // After register, we login automatically
    await login(userData.email, userData.password);
  }, [login]);

  const signInWithGoogle = useCallback(async (role: 'artist' | 'buyer', disability: DisabilityType) => {
     // Social login usually requires a popup and a redirect or a token exchange
     // Since the user wants JWT + Node, and social login usually involves the client-side Firebase Auth,
     // I will provide a mock or explain that it requires more setup for custom JWT backends.
     // For now, I'll keep the UI but point to standard register/login.
     throw new Error("La connexion Google n'est pas encore configurée pour le système JWT personnalisé.");
  }, []);

  const signInWithGithub = useCallback(async (role: 'artist' | 'buyer', disability: DisabilityType) => {
     throw new Error("La connexion Github n'est pas encore configurée pour le système JWT personnalisé.");
  }, []);

  const updateProfile = useCallback(async (data: { disabilityType?: DisabilityType; displayName?: string; bio?: string }) => {
    const token = localStorage.getItem('arthand_token');
    if (!token) return;

    const response = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const updatedUser = await response.json();
      setUser(updatedUser);
    } else {
      const errData = await response.json();
      throw new Error(errData.error || "Erreur lors de la mise à jour du profil");
    }
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem('arthand_token');
    setUser(null);
  }, []);

  const contextValue = useMemo(() => ({
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    signInWithGoogle,
    signInWithGithub
  }), [user, loading, login, register, logout, updateProfile, signInWithGoogle, signInWithGithub]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
