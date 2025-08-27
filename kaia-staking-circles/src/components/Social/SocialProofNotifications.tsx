import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Notification {
  id: string;
  type: 'stake' | 'join' | 'achievement' | 'referral' | 'milestone';
  user: string;
  avatar: string;
  message: string;
  time: string;
  amount?: number;
  circle?: string;
}

export const SocialProofNotifications: React.FC = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currentNotification, setCurrentNotification] = useState<Notification | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  
  // Mock notifications that would come from real-time updates
  const mockNotifications: Notification[] = [
    {
      id: '1',
      type: 'stake',
      user: 'Alice Kim',
      avatar: '👩',
      message: 'just staked 500 KAIA',
      time: '2 min ago',
      amount: 500,
      circle: 'Seoul Staking Circle'
    },
    {
      id: '2',
      type: 'join',
      user: 'David Park',
      avatar: '👨‍💻',
      message: 'joined Tokyo Staking Circle',
      time: '5 min ago',
      circle: 'Tokyo Staking Circle'
    },
    {
      id: '3',
      type: 'achievement',
      user: 'Emma Sato',
      avatar: '👩‍🎨',
      message: 'unlocked Diamond Hands NFT',
      time: '8 min ago'
    },
    {
      id: '4',
      type: 'milestone',
      user: 'Seoul Circle',
      avatar: '🏙️',
      message: 'reached 50,000 KAIA staked!',
      time: '15 min ago',
      amount: 50000
    },
    {
      id: '5',
      type: 'referral',
      user: 'Mike Chen',
      avatar: '👨',
      message: 'invited 3 friends',
      time: '20 min ago'
    },
    {
      id: '6',
      type: 'stake',
      user: 'Sarah Lee',
      avatar: '👩‍💼',
      message: 'added 1,000 KAIA to her stake',
      time: '25 min ago',
      amount: 1000
    }
  ];
  
  useEffect(() => {
    // Simulate receiving notifications
    let notificationIndex = 0;
    
    const showNotification = () => {
      if (notificationIndex < mockNotifications.length) {
        const notification = mockNotifications[notificationIndex];
        setCurrentNotification(notification);
        setIsVisible(true);
        
        // Hide after 4 seconds
        setTimeout(() => {
          setIsVisible(false);
          setTimeout(() => {
            setCurrentNotification(null);
          }, 300);
        }, 4000);
        
        notificationIndex++;
      } else {
        notificationIndex = 0; // Loop back to start
      }
    };
    
    // Show first notification after 2 seconds
    const initialTimeout = setTimeout(showNotification, 2000);
    
    // Then show notifications every 8 seconds
    const interval = setInterval(showNotification, 8000);
    
    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, []);
  
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'stake': return '💰';
      case 'join': return '🎉';
      case 'achievement': return '🏆';
      case 'referral': return '🎯';
      case 'milestone': return '🚀';
      default: return '📢';
    }
  };
  
  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'stake': return 'from-green-500 to-emerald-500';
      case 'join': return 'from-blue-500 to-cyan-500';
      case 'achievement': return 'from-purple-500 to-pink-500';
      case 'referral': return 'from-orange-500 to-red-500';
      case 'milestone': return 'from-yellow-500 to-amber-500';
      default: return 'from-gray-500 to-gray-600';
    }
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
                <span className="text-lg">{currentNotification.avatar}</span>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {currentNotification.user}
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
              
              {currentNotification.circle && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  📍 {currentNotification.circle}
                </p>
              )}
              
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {currentNotification.time}
              </p>
            </div>
            
            {/* Close button */}
            <button
              onClick={() => setIsVisible(false)}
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
  
  const allNotifications: Notification[] = [
    {
      id: '1',
      type: 'stake',
      user: 'Alice Kim',
      avatar: '👩',
      message: 'just staked 500 KAIA',
      time: '2 min ago',
      amount: 500,
      circle: 'Seoul Staking Circle'
    },
    {
      id: '2',
      type: 'join',
      user: 'David Park',
      avatar: '👨‍💻',
      message: 'joined Tokyo Staking Circle',
      time: '5 min ago',
      circle: 'Tokyo Staking Circle'
    },
    {
      id: '3',
      type: 'achievement',
      user: 'Emma Sato',
      avatar: '👩‍🎨',
      message: 'unlocked Diamond Hands NFT',
      time: '8 min ago'
    },
    {
      id: '4',
      type: 'milestone',
      user: 'Seoul Circle',
      avatar: '🏙️',
      message: 'reached 50,000 KAIA staked!',
      time: '15 min ago',
      amount: 50000
    },
    {
      id: '5',
      type: 'referral',
      user: 'Mike Chen',
      avatar: '👨',
      message: 'invited 3 friends',
      time: '20 min ago'
    },
    {
      id: '6',
      type: 'stake',
      user: 'Sarah Lee',
      avatar: '👩‍💼',
      message: 'added 1,000 KAIA to her stake',
      time: '25 min ago',
      amount: 1000
    },
    {
      id: '7',
      type: 'join',
      user: 'Tom Wilson',
      avatar: '👨‍🎓',
      message: 'created Busan Whales Club',
      time: '30 min ago',
      circle: 'Busan Whales Club'
    },
    {
      id: '8',
      type: 'achievement',
      user: 'Jenny Park',
      avatar: '👩‍🔬',
      message: 'completed 30-day streak',
      time: '45 min ago'
    }
  ];
  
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
          <div className="space-y-4">
            {allNotifications.map((notification) => (
              <div
                key={notification.id}
                className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="text-2xl">
                  {notification.avatar}
                </div>
                
                <div className="flex-1">
                  <p className="text-sm">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {notification.user}
                    </span>
                    <span className="text-gray-600 dark:text-gray-300 ml-1">
                      {notification.message}
                    </span>
                    {notification.amount && (
                      <span className="ml-1 font-bold text-kaia-primary">
                        ({notification.amount.toLocaleString()} KAIA)
                      </span>
                    )}
                  </p>
                  
                  {notification.circle && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      📍 {notification.circle}
                    </p>
                  )}
                  
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {notification.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};