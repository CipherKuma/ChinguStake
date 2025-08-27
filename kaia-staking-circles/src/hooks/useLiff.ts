import { useState, useEffect } from 'react';
import liff from '@line/liff';
import type { User } from '@/types';

interface UseLiffReturn {
  isInitialized: boolean;
  isLoggedIn: boolean;
  user: User | null;
  error: Error | null;
  login: () => Promise<void>;
  logout: () => void;
  shareMessage: (message: string) => Promise<void>;
}

export const useLiff = (liffId: string): UseLiffReturn => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const initLiff = async () => {
      try {
        await liff.init({ liffId });
        setIsInitialized(true);

        if (liff.isLoggedIn()) {
          setIsLoggedIn(true);
          const profile = await liff.getProfile();
          const language = liff.getLanguage() as 'en' | 'ko' | 'ja';
          
          setUser({
            id: profile.userId,
            lineUserId: profile.userId,
            displayName: profile.displayName,
            pictureUrl: profile.pictureUrl,
            locale: language || 'en',
            joinedAt: new Date()
          });
        }
      } catch (err) {
        setError(err as Error);
        console.error('LIFF initialization failed:', err);
      }
    };

    initLiff();
  }, [liffId]);

  const login = async () => {
    if (!isInitialized) return;
    
    try {
      if (!liff.isLoggedIn()) {
        liff.login();
      }
    } catch (err) {
      setError(err as Error);
    }
  };

  const logout = () => {
    if (!isInitialized) return;
    
    if (liff.isLoggedIn()) {
      liff.logout();
      setIsLoggedIn(false);
      setUser(null);
    }
  };

  const shareMessage = async (message: string) => {
    if (!isInitialized || !liff.isLoggedIn()) return;
    
    try {
      await liff.shareTargetPicker([
        {
          type: 'text',
          text: message
        }
      ]);
    } catch (err) {
      setError(err as Error);
    }
  };

  return {
    isInitialized,
    isLoggedIn,
    user,
    error,
    login,
    logout,
    shareMessage
  };
};