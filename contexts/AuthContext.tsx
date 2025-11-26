
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { SupabaseSession, UserProfile } from '../types';
import { supabase, fetchUserProfile, signOut, signIn, signUp } from '../services/supabaseClient';

interface AuthContextType {
  session: SupabaseSession | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isProfileSetup: boolean;
  isAdmin: boolean;
  refreshProfile: () => Promise<void>;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<SupabaseSession | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0); // Used to force re-renders

  const loadProfile = async (userId: string) => {
    try {
      console.log("DEBUG: Loading Profile for", userId);
      const profile = await fetchUserProfile(userId);
      if (profile) {
          setUserProfile(profile as UserProfile);
      }
    } catch (error) {
      console.error("Failed to load profile", error);
    }
  };

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
        await loadProfile(session.user.id);
        setTick(t => t + 1); // Force update
    }
  }, [session]);

  useEffect(() => {
    // FAST INIT - Don't wait for network
    const init = async () => {
        try {
            // Check local storage directly for speed
            const localToken = localStorage.getItem('supabase.auth.token');
            if (localToken) {
                const parsed = JSON.parse(localToken);
                setSession(parsed);
                if(parsed.user?.id) await loadProfile(parsed.user.id);
            }
        } catch(e) { console.error(e); }
        finally { setLoading(false); }
    };
    init();
  }, []);

  const login = async (email: string, pass: string) => {
      const { session: newSession, error } = await signIn(email, pass);
      if (error) throw error;
      if (newSession) {
          setSession(newSession);
          await loadProfile(newSession.user.id);
      }
  };

  const register = async (email: string, pass: string, username: string) => {
      const { session: newSession, error } = await signUp(email, pass, username);
      if (error) throw error;
      if (newSession) {
          setSession(newSession);
          await loadProfile(newSession.user.id);
      }
  };

  const logout = async () => {
    await signOut();
    setSession(null);
    setUserProfile(null);
  };

  const isAdmin = userProfile?.role === 'ADMIN';
  // Strict check
  const isProfileSetup = userProfile?.isProfileSetup === true;

  return (
    <AuthContext.Provider value={{ 
      session, 
      userProfile, 
      loading, 
      isProfileSetup, 
      isAdmin,
      refreshProfile,
      login,
      register,
      logout 
    }}>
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
