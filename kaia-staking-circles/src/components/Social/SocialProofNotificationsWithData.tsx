import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '@contexts/AppContext';
import type { SocialActivity } from '@services/socialService';

export const SocialProofNotifications: React.FC = () => {
  const { t } = useTranslation();
  const { recentActivities } = useApp();
  const [currentNotification, setCurrentNotification] = useState<SocialActivity | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [notificationQueue, setNotificationQueue] = useState<SocialActivity[]>([]);
  
  // Listen for new activities and show them as notifications
  useEffect(() => {
    if (recentActivities.length > 0) {
      const latestActivity = recentActivities[0];
      
      // Only show notifications for activities that are less than 5 minutes old
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      if (new Date(latestActivity.createdAt) > fiveMinutesAgo) {
        setNotificationQueue(prev => {
          // Avoid duplicates
          if (!prev.find(n => n.id === latestActivity.id)) {
            return [latestActivity, ...prev].slice(0, 5); // Keep max 5 in queue
          }
          return prev;
        });
      }
    }
  }, [recentActivities]);

  // Process notification queue
  useEffect(() => {
    if (notificationQueue.length > 0 && !currentNotification) {
      const nextNotification = notificationQueue[0];
      setCurrentNotification(nextNotification);
      setIsVisible(true);
      setNotificationQueue(prev => prev.slice(1));
      
      // Hide after 4 seconds
      const hideTimeout = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => {
          setCurrentNotification(null);
        }, 300);
      }, 4000);
      
      return () => clearTimeout(hideTimeout);
    }
  }, [notificationQueue, currentNotification]);
  
  const getNotificationIcon = (type: SocialActivity['type']) => {
    switch (type) {
      case 'stake': return '💰';
      case 'join': return '🎉';
      case 'achievement': return '🏆';
      case 'referral': return '🎯';
      case 'milestone': return '🚀';
      case 'unstake': return '📤';
      default: return '📢';
    }
  };
  
  const getNotificationColor = (type: SocialActivity['type']) => {
    switch (type) {
      case 'stake': return 'from-green-500 to-emerald-500';
      case 'join': return 'from-blue-500 to-cyan-500';
      case 'achievement': return 'from-purple-500 to-pink-500';
      case 'referral': return 'from-orange-500 to-red-500';
      case 'milestone': return 'from-yellow-500 to-amber-500';
      case 'unstake': return 'from-red-500 to-pink-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };
  
  if (!currentNotification) return null;
  
  return (
    <div
      className={`fixed top-20 left-4 right-4 md:left-auto md:right-4 md:w-96 z-30 transition-all duration-300 transform ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
      }`}
    >
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden">
        {/* Gradient Header */}
        <div className={`h-1 bg-gradient-to-r ${getNotificationColor(currentNotification.type)}`} />
        
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="flex-shrink-0 text-2xl">
              {getNotificationIcon(currentNotification.type)}
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {currentNotification.userAvatar && (
                  currentNotification.userAvatar.startsWith('http') ? (
                    <img 
                      src={currentNotification.userAvatar} 
                      alt={currentNotification.userName}
                      className="w-6 h-6 rounded-full"
                    />
                  ) : (
                    <span className="text-lg">{currentNotification.userAvatar}</span>
                  )
                )}
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {currentNotification.userName}
                </p>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {currentNotification.message}
                {currentNotification.amount && (
                  <span className="ml-1 font-bold text-kaia-primary">
                    ({currentNotification.amount.toLocaleString()} KAIA)
                  </span>
                )}
              </p>
              
              {currentNotification.circleName && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  📍 {currentNotification.circleName}
                </p>
              )}
              
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {formatTimeAgo(currentNotification.createdAt)}
              </p>
            </div>
            
            {/* Close button */}
            <button
              onClick={() => {
                setIsVisible(false);
                setTimeout(() => setCurrentNotification(null), 300);
              }}
              className="flex-shrink-0 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Activity Feed Component for showing all notifications
interface ActivityFeedProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { recentActivities } = useApp();
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b dark:border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {t('activity.title', '🔥 Live Activity Feed')}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {recentActivities.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                {t('activity.noActivities', 'No recent activities')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="text-2xl">
                    {activity.userAvatar && activity.userAvatar.startsWith('http') ? (
                      <img 
                        src={activity.userAvatar} 
                        alt={activity.userName}
                        className="w-8 h-8 rounded-full"
                      />
                    ) : (
                      <span>{activity.userAvatar || '👤'}</span>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {activity.userName}
                      </span>
                      <span className="text-gray-600 dark:text-gray-300 ml-1">
                        {activity.message}
                      </span>
                      {activity.amount && (
                        <span className="ml-1 font-bold text-kaia-primary">
                          ({activity.amount.toLocaleString()} KAIA)
                        </span>
                      )}
                    </p>
                    
                    {activity.circleName && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        📍 {activity.circleName}
                      </p>
                    )}
                    
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {new Date(activity.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};