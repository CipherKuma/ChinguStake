import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@components/UI/Button';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  circleId: string;
  circleName: string;
}

export const InviteModal: React.FC<InviteModalProps> = ({ 
  isOpen, 
  onClose, 
  circleId,
  circleName 
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'link' | 'qr' | 'contacts'>('link');
  const [copied, setCopied] = useState(false);
  
  // Generate mock invite link
  const inviteLink = `https://chingustake.app/join/${circleId}`;
  
  // Generate mock QR code data URL (in production, use a QR library)
  const generateQRCode = () => {
    // This is a placeholder - in production, use a library like qrcode.js
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Simple pattern for demo
      ctx.fillStyle = '#000';
      for (let i = 0; i < 10; i++) {
        for (let j = 0; j < 10; j++) {
          if ((i + j) % 2 === 0) {
            ctx.fillRect(i * 20, j * 20, 20, 20);
          }
        }
      }
      // Add text in center
      ctx.fillStyle = '#fff';
      ctx.fillRect(60, 80, 80, 40);
      ctx.fillStyle = '#000';
      ctx.font = '12px Arial';
      ctx.fillText('QR Code', 75, 105);
    }
    return canvas.toDataURL();
  };
  
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };
  
  const shareViaLine = () => {
    // LINE share URL
    const lineShareUrl = `https://line.me/R/share?text=${encodeURIComponent(`Join my ChinguStake circle: ${circleName}\n${inviteLink}`)}`;
    window.open(lineShareUrl, '_blank');
  };
  
  const mockContacts = [
    { id: '1', name: 'Alice Kim', avatar: '👩', isLineUser: true },
    { id: '2', name: 'Bob Park', avatar: '👨', isLineUser: true },
    { id: '3', name: 'Carol Lee', avatar: '👩‍💼', isLineUser: false },
    { id: '4', name: 'David Tanaka', avatar: '👨‍💻', isLineUser: true },
    { id: '5', name: 'Emma Sato', avatar: '👩‍🎨', isLineUser: true },
  ];
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md">
        <div className="p-6 border-b dark:border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {t('invite.title', 'Invite to Circle')}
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
            {circleName}
          </p>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex border-b dark:border-gray-800">
          {[
            { key: 'link', label: t('invite.byLink', 'Link'), icon: '🔗' },
            { key: 'qr', label: t('invite.byQR', 'QR Code'), icon: '📱' },
            { key: 'contacts', label: t('invite.contacts', 'Contacts'), icon: '👥' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as 'link' | 'qr' | 'contacts')}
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
          {/* Link Tab */}
          {activeTab === 'link' && (
            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  {t('invite.shareLink', 'Share this link')}
                </p>
                <p className="font-mono text-sm text-gray-900 dark:text-white break-all">
                  {inviteLink}
                </p>
              </div>
              
              <div className="flex gap-2">
                <Button
                  onClick={copyToClipboard}
                  variant="secondary"
                  fullWidth
                >
                  {copied ? t('common.copied', 'Copied!') : t('common.copy', 'Copy Link')}
                </Button>
                <Button
                  onClick={shareViaLine}
                  variant="primary"
                  fullWidth
                >
                  {t('invite.shareViaLine', 'Share via LINE')}
                </Button>
              </div>
            </div>
          )}
          
          {/* QR Code Tab */}
          {activeTab === 'qr' && (
            <div className="space-y-4 text-center">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl inline-block">
                <img
                  src={generateQRCode()}
                  alt="QR Code"
                  className="w-48 h-48 mx-auto"
                />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('invite.scanQR', 'Scan this QR code to join the circle')}
              </p>
              <Button
                onClick={() => {
                  // In production, implement save/share QR functionality
                  console.log('Save QR code');
                }}
                variant="primary"
                fullWidth
              >
                {t('invite.saveQR', 'Save QR Code')}
              </Button>
            </div>
          )}
          
          {/* Contacts Tab */}
          {activeTab === 'contacts' && (
            <div className="space-y-3">
              <div className="max-h-64 overflow-y-auto">
                {mockContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{contact.avatar}</span>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {contact.name}
                        </p>
                        {contact.isLineUser && (
                          <p className="text-xs text-green-600 dark:text-green-400">
                            LINE User
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      className="px-3 py-1 text-sm font-medium text-kaia-primary hover:bg-kaia-primary/10 rounded-lg transition-colors"
                    >
                      {t('invite.send', 'Invite')}
                    </button>
                  </div>
                ))}
              </div>
              
              <Button
                onClick={() => {
                  // In production, implement LINE contacts import
                  console.log('Import LINE contacts');
                }}
                variant="secondary"
                fullWidth
              >
                {t('invite.importContacts', 'Import LINE Contacts')}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};