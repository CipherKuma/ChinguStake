import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@components/UI/Button';
import { liffService } from '@/services/liffService';
import { useApp } from '@/contexts/AppContext';
import type { Circle } from '@/types';

interface InviteModalProps {
  circle: Circle;
  onClose: () => void;
}

export const InviteModal: React.FC<InviteModalProps> = ({ 
  circle, 
  onClose 
}) => {
  const { t } = useTranslation();
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState<'share' | 'link' | 'qr'>('share');
  const [copied, setCopied] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  
  // Generate invite link with referral tracking
  const inviteLink = liffService.createUniversalLink(`/join/${circle.id}${user ? `?ref=${user.lineUserId}` : ''}`);
  
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = inviteLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  const handleLineShare = async () => {
    if (!liffService.isLoggedIn()) {
      alert(t('invite.loginRequired', 'Please log in to share via LINE'));
      return;
    }

    setIsSharing(true);
    try {
      // Create rich invite message
      const inviteMessage = liffService.createReferralInviteMessage(
        user?.displayName || 'A friend', 
        100, // bonus amount
        circle.id
      );

      // Also create a simple text message as fallback
      const textMessage = {
        type: 'text',
        text: `🎉 Join me on ChinguStake!\n\n` +
              `Circle: ${circle.name}\n` +
              `${circle.description}\n\n` +
              `💰 Minimum stake: ${circle.minStakeAmount} KAIA\n` +
              `👥 ${circle.memberIds.length}/${circle.maxMembers} members\n\n` +
              `Join now: ${inviteLink}`
      };

      // Try to use shareTargetPicker with both messages
      await liffService.shareTargetPicker([inviteMessage, textMessage]);
      
      console.log('Successfully shared invite to LINE');
      onClose();
    } catch (error) {
      console.error('Failed to share via LINE:', error);
      
      // Fallback to simple web share if LINE share fails
      if (navigator.share) {
        try {
          await navigator.share({
            title: `Join ${circle.name} on ChinguStake`,
            text: `Join my staking circle: ${circle.name}`,
            url: inviteLink
          });
          onClose();
        } catch (shareError) {
          console.error('Web share also failed:', shareError);
          alert(t('invite.shareError', 'Failed to share. Please copy the link manually.'));
        }
      } else {
        alert(t('invite.shareError', 'Failed to share. Please copy the link manually.'));
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleDirectMessage = async () => {
    if (!liffService.isInClient()) {
      alert(t('invite.lineAppRequired', 'This feature only works in the LINE app'));
      return;
    }

    try {
      const inviteMessage = {
        type: 'text',
        text: `🎉 I invited you to join my ChinguStake circle!\n\n` +
              `Circle: ${circle.name}\n` +
              `${circle.description}\n\n` +
              `Join here: ${inviteLink}`
      };

      await liffService.sendMessages([inviteMessage]);
      alert(t('invite.messageSent', 'Invite message sent!'));
      onClose();
    } catch (error) {
      console.error('Failed to send direct message:', error);
      alert(t('invite.messageError', 'Failed to send message. Please try sharing instead.'));
    }
  };

  const generateQRCodeUrl = () => {
    // Using QR Server API for demonstration
    // In production, you might want to use your own QR generation service
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/`;
    const params = new URLSearchParams({
      size: '200x200',
      data: inviteLink,
      format: 'png',
      bgcolor: 'FFFFFF',
      color: '000000',
      margin: '10'
    });
    return `${qrApiUrl}?${params.toString()}`;
  };

  const downloadQR = async () => {
    try {
      const qrUrl = generateQRCodeUrl();
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `${circle.name}-invite-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download QR code:', error);
      alert(t('invite.downloadError', 'Failed to download QR code'));
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="p-6 border-b dark:border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {t('invite.title', 'Invite Friends')}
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
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {circle.name}
          </p>
          <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
            <span>👥 {circle.memberIds.length}/{circle.maxMembers}</span>
            <span>•</span>
            <span>💰 {circle.minStakeAmount} KAIA min</span>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex border-b dark:border-gray-800">
          {[
            { key: 'share', label: t('invite.shareViaLine', 'LINE Share'), icon: '📤' },
            { key: 'link', label: t('invite.copyLink', 'Copy Link'), icon: '🔗' },
            { key: 'qr', label: t('invite.qrCode', 'QR Code'), icon: '📱' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as 'share' | 'link' | 'qr')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-kaia-primary border-b-2 border-kaia-primary'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
        
        <div className="p-6">
          {/* LINE Share Tab */}
          {activeTab === 'share' && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-6xl mb-4">🎉</div>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {t('invite.shareDescription', 'Share this circle with your LINE friends and earn rewards together!')}
                </p>
              </div>
              
              <div className="space-y-3">
                <Button
                  onClick={handleLineShare}
                  variant="primary"
                  fullWidth
                  disabled={isSharing}
                  className="bg-[#00C300] hover:bg-[#00B300] text-white"
                >
                  {isSharing 
                    ? t('invite.sharing', 'Sharing...') 
                    : (
                      <>
                        <span className="mr-2">💬</span>
                        {t('invite.shareTargetPicker', 'Choose LINE Friends')}
                      </>
                    )
                  }
                </Button>

                {liffService.isInClient() && (
                  <Button
                    onClick={handleDirectMessage}
                    variant="secondary"
                    fullWidth
                  >
                    <span className="mr-2">📨</span>
                    {t('invite.sendDirectMessage', 'Send Direct Message')}
                  </Button>
                )}
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  💡 {t('invite.tip', 'Tip: When your friends join and stake, you both earn bonus rewards!')}
                </p>
              </div>
            </div>
          )}
          
          {/* Copy Link Tab */}
          {activeTab === 'link' && (
            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  {t('invite.shareLink', 'Invite Link')}
                </p>
                <p className="font-mono text-sm text-gray-900 dark:text-white break-all">
                  {inviteLink}
                </p>
              </div>
              
              <Button
                onClick={copyToClipboard}
                variant="primary"
                fullWidth
              >
                {copied 
                  ? (
                    <>
                      <span className="mr-2">✅</span>
                      {t('common.copied', 'Copied!')}
                    </>
                  ) 
                  : (
                    <>
                      <span className="mr-2">📋</span>
                      {t('common.copy', 'Copy Link')}
                    </>
                  )
                }
              </Button>

              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t('invite.linkInstructions', 'Share this link anywhere - messaging apps, social media, or email!')}
                </p>
              </div>
            </div>
          )}
          
          {/* QR Code Tab */}
          {activeTab === 'qr' && (
            <div className="space-y-4 text-center">
              <div className="bg-white p-6 rounded-xl inline-block border dark:border-gray-700">
                <img
                  src={generateQRCodeUrl()}
                  alt="QR Code"
                  className="w-48 h-48 mx-auto"
                  onError={(e) => {
                    // Fallback if QR service fails
                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+UVIgQ29kZTwvdGV4dD48L3N2Zz4=';
                  }}
                />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('invite.scanQR', 'Scan this QR code to join the circle')}
              </p>
              <Button
                onClick={downloadQR}
                variant="primary"
                fullWidth
              >
                <span className="mr-2">💾</span>
                {t('invite.downloadQR', 'Download QR Code')}
              </Button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            {t('invite.footer', 'New members who join through your invite will help grow the circle!')}
          </p>
        </div>
      </div>
    </div>
  );
};