import { useState, useEffect } from 'react';
import liff from '@line/liff';
import { LINE_CONFIG, validateConfig } from '@/config/lineConfig';
import type { User } from '@/types';

interface UseMiniAppReturn {
  isInitialized: boolean;
  isInClient: boolean;
  user: User | null;
  error: Error | null;
  liffId: string | null;
  channelId: string | null;
  shareMessage: (message: string) => Promise<void>;
  closeWindow: () => void;
  openExternalBrowser: (url: string) => void;
}

export const useMiniApp = (): UseMiniAppReturn => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInClient, setIsInClient] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [liffId, setLiffId] = useState<string | null>(null);

  useEffect(() => {
    const initMiniApp = async () => {
      try {
        // Validate configuration
        if (!validateConfig()) {
          console.error('Invalid LINE Mini App configuration. Please check your .env file');
          return;
        }
        
        // Get the LIFF ID for current environment
        const currentLiffId = LINE_CONFIG.getCurrentLiffId();
        
        if (currentLiffId && !currentLiffId.includes('your-')) {
          setLiffId(currentLiffId);
          
          // Initialize LIFF for LINE Mini App
          await liff.init({ 
            liffId: currentLiffId,
            withLoginOnExternalBrowser: true 
          });
          
          setIsInitialized(true);
          setIsInClient(liff.isInClient());

          // Get user profile from LIFF
          if (liff.isLoggedIn()) {
            try {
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
            } catch (profileError) {
              console.log('Profile not available:', profileError);
            }
          }
        } else {
          setError(new Error('LIFF ID not configured. Please check LINE Developer Console.'));
        }
      } catch (err) {
        setError(err as Error);
        console.error('Mini App initialization failed:', err);
      }
    };

    initMiniApp();
  }, []);

  const shareMessage = async (message: string) => {
    if (!isInitialized || !liff.isInClient()) return;
    
    try {
      if (liff.isApiAvailable('shareTargetPicker')) {
        await liff.shareTargetPicker([
          {
            type: 'text',
            text: message
          }
        ]);
      } else {
        // Fallback for Mini App context
        console.log('Share API not available in Mini App');
      }
    } catch (err) {
      setError(err as Error);
    }
  };

  const closeWindow = () => {
    if (isInitialized && liff.isInClient()) {
      liff.closeWindow();
    }
  };

  const openExternalBrowser = (url: string) => {
    if (isInitialized && liff.isInClient()) {
      liff.openWindow({
        url: url,
        external: true
      });
    } else {
      window.open(url, '_blank');
    }
  };

  return {
    isInitialized,
    isInClient,
    user,
    error,
    liffId,
    channelId: LINE_CONFIG.channelId || null,
    shareMessage,
    closeWindow,
    openExternalBrowser
  };
};