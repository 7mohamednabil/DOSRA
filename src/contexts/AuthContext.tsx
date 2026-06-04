import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

interface AuthContextType {
  session: any;
  user: any;
  isGuest: boolean;
  loading: boolean;
  setGuest: (value: boolean) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<any>(null);
  const [isGuest, setIsGuestState] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  const setGuest = (value: boolean) => {
    setIsGuestState(value);
    if (value) {
      localStorage.setItem('dosra_guest', 'true');
    } else {
      localStorage.removeItem('dosra_guest');
    }
  };

  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          if (error.message?.includes('Refresh Token') || error.message?.includes('refresh_token')) {
            const keys = Object.keys(localStorage).filter(k => k.startsWith('sb-') && k.endsWith('-auth-token'));
            keys.forEach(k => localStorage.removeItem(k));
            await supabase.auth.signOut().catch(() => {});
          }
          setSession(null);
        } else {
          setSession(session);
        }
      } catch (err) {
        setSession(null);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
        setSession(session);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
      } else {
        setSession(session);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    localStorage.removeItem('dosra_guest');
    setIsGuestState(false);
    await supabase.auth.signOut();
  };

  const value = {
    session,
    user: session?.user || null,
    isGuest,
    loading,
    setGuest,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
