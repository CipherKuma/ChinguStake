// LINE Mini App Configuration
// Channel credentials are kept in environment variables for security

export const LINE_CONFIG = {
  channelId: import.meta.env.VITE_LINE_CHANNEL_ID,
  environment: import.meta.env.VITE_APP_ENV || 'develop',
  
  // LIFF IDs for different environments
  liffIds: {
    develop: import.meta.env.VITE_LIFF_ID_DEVELOP,
    review: import.meta.env.VITE_LIFF_ID_REVIEW,
    published: import.meta.env.VITE_LIFF_ID_PUBLISHED,
  },
  
  // Get the appropriate LIFF ID based on environment
  getCurrentLiffId: function() {
    const env = this.environment as keyof typeof this.liffIds;
    return this.liffIds[env] || this.liffIds.develop;
  },
  
  // API endpoints
  api: {
    baseUrl: import.meta.env.VITE_API_URL,
  }
};

// Validate configuration
export const validateConfig = () => {
  if (!LINE_CONFIG.channelId) {
    console.warn('LINE Channel ID is not configured. Please set VITE_LINE_CHANNEL_ID in your .env file');
  }
  
  const liffId = LINE_CONFIG.getCurrentLiffId();
  if (!liffId || liffId.includes('your-')) {
    console.warn(`LIFF ID for ${LINE_CONFIG.environment} environment is not configured. Please set it in your .env file`);
    return false;
  }
  
  return true;
};

// Never expose the channel secret in client-side code
// The channel secret should only be used on the backend