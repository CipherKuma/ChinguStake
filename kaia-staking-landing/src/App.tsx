import { useEffect, useState } from 'react';
import liff from '@line/liff';

function App() {
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const liffId = 
    import.meta.env.VITE_APP_ENV === 'published' 
      ? import.meta.env.VITE_LIFF_ID_PUBLISHED
      : import.meta.env.VITE_APP_ENV === 'review'
      ? import.meta.env.VITE_LIFF_ID_REVIEW
      : import.meta.env.VITE_LIFF_ID_DEVELOP;

  useEffect(() => {
    initializeLiff();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeLiff = async () => {
    try {
      await liff.init({ liffId });
      
      if (liff.isLoggedIn()) {
        // LINE will automatically redirect to endpoint URL
        // No manual redirect needed
      }
      
      setIsInitializing(false);
    } catch (err) {
      console.error('LIFF initialization failed', err);
      setError('Failed to initialize LINE Login');
      setIsInitializing(false);
    }
  };

  const handleLogin = () => {
    if (!liff.isLoggedIn()) {
      liff.login();
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-kaia-primary to-kaia-secondary flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-8 relative">
            <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-25"></div>
            <div className="relative bg-white rounded-full w-24 h-24 flex items-center justify-center">
              <span className="text-4xl font-bold text-kaia-primary">K</span>
            </div>
          </div>
          <p className="text-white text-lg">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-kaia-primary to-kaia-secondary flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto bg-gradient-to-r from-kaia-primary to-kaia-secondary rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl font-bold text-white">K</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">KAIA Staking Circles</h1>
            <p className="text-gray-600 mt-2">Social Staking Together</p>
          </div>

          {/* Login Section */}
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-800 mb-2">
                Welcome to KAIA Staking Circles
              </h2>
              <p className="text-sm text-gray-600">
                Connect with your LINE account to join staking circles and earn rewards together
              </p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              className="w-full bg-[#00B900] hover:bg-[#00A000] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.348 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
              </svg>
              <span>Login with LINE</span>
            </button>

            <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Secure login powered by LINE</span>
            </div>
          </div>

          {/* Features */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl mb-1">🌐</div>
                <p className="text-xs text-gray-600">Multi-language</p>
              </div>
              <div>
                <div className="text-2xl mb-1">💰</div>
                <p className="text-xs text-gray-600">Earn Rewards</p>
              </div>
              <div>
                <div className="text-2xl mb-1">👥</div>
                <p className="text-xs text-gray-600">Social Staking</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-white text-sm">
          <p className="opacity-90">
            By logging in, you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;