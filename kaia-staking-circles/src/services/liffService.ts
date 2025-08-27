import liff from '@line/liff';

export interface LiffProfile {
  userId: string;
  displayName: string;
  pictureUrl?: string;
  statusMessage?: string;
  email?: string;
}

export interface LiffContext {
  type: 'utou' | 'room' | 'group' | 'square_chat' | 'external' | null;
  viewType: 'compact' | 'tall' | 'full' | 'cover' | 'new_full' | null;
  userId?: string;
  utouId?: string;
  roomId?: string;
  groupId?: string;
  squareChatId?: string;
  squareMemberId?: string;
}

export interface FlexMessage {
  type: 'flex';
  altText: string;
  contents: any;
}

class LiffService {
  private initialized = false;
  private liffId: string | null = null;

  async init(liffId: string) {
    if (this.initialized) return;
    
    try {
      await liff.init({ liffId });
      this.liffId = liffId;
      this.initialized = true;
      
      // Auto-login if not logged in
      if (!liff.isLoggedIn() && liff.isInClient()) {
        await liff.login();
      }
    } catch (error) {
      console.error('LIFF init failed:', error);
      throw error;
    }
  }

  // Authentication & Profile
  isLoggedIn(): boolean {
    return liff.isLoggedIn();
  }

  async getProfile(): Promise<LiffProfile | null> {
    if (!this.isLoggedIn()) return null;
    
    try {
      const profile = await liff.getProfile();
      const idToken = liff.getDecodedIDToken();
      
      return {
        ...profile,
        email: idToken?.email
      };
    } catch (error) {
      console.error('Failed to get profile:', error);
      return null;
    }
  }

  getAccessToken(): string | null {
    return liff.getAccessToken();
  }

  // Context & Environment
  getContext(): LiffContext | null {
    return liff.getContext() as LiffContext | null;
  }

  isInClient(): boolean {
    return liff.isInClient();
  }

  getOS(): 'ios' | 'android' | 'web' | undefined {
    return liff.getOS() as 'ios' | 'android' | 'web' | undefined;
  }

  getLineVersion(): string | null {
    return liff.getLineVersion();
  }

  getLanguage(): string {
    return liff.getLanguage() || 'en';
  }

  // Social Sharing
  async shareTargetPicker(messages: any[], options?: { isMultiple?: boolean }) {
    if (!this.isLoggedIn()) {
      throw new Error('User must be logged in to share');
    }

    try {
      const result = await liff.shareTargetPicker(messages, options);
      return result;
    } catch (error) {
      console.error('Share failed:', error);
      throw error;
    }
  }

  async sendMessages(messages: any[]) {
    if (!liff.isInClient()) {
      throw new Error('This feature only works in LINE app');
    }

    try {
      await liff.sendMessages(messages);
    } catch (error) {
      console.error('Send messages failed:', error);
      throw error;
    }
  }

  // QR Code Scanner
  async scanCode(): Promise<string | null> {
    if (!liff.isInClient()) {
      throw new Error('QR scanner only works in LINE app');
    }

    try {
      const result = await liff.scanCodeV2();
      return result?.value || null;
    } catch (error) {
      console.error('QR scan failed:', error);
      return null;
    }
  }

  // Permissions
  async checkPermission(permission: 'profile' | 'openid' | 'email'): Promise<boolean> {
    try {
      const result = await liff.permission.query(permission);
      return result.state === 'granted';
    } catch (error) {
      console.error('Permission check failed:', error);
      return false;
    }
  }

  async requestPermission(permission: 'profile' | 'openid' | 'email'): Promise<boolean> {
    try {
      await (liff.permission as any).request(permission);
      return true;
    } catch (error) {
      console.error('Permission request failed:', error);
      return false;
    }
  }

  // Deep Linking
  createUniversalLink(path: string): string {
    return `https://liff.line.me/${this.liffId}${path}`;
  }

  getReferrer(): string | null {
    const context = this.getContext();
    return context?.utouId || null;
  }

  // Window Controls
  closeWindow() {
    if (liff.isInClient()) {
      liff.closeWindow();
    }
  }

  openWindow(url: string, external = false) {
    liff.openWindow({ url, external });
  }

  // Flex Message Builders
  createStakingUpdateMessage(circleName: string, amount: number, apy: number): FlexMessage {
    return {
      type: 'flex',
      altText: `${circleName} Staking Update`,
      contents: {
        type: 'bubble',
        hero: {
          type: 'image',
          url: 'https://chingustake.app/banner.png',
          size: 'full',
          aspectRatio: '20:13',
          aspectMode: 'cover'
        },
        body: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'text',
              text: circleName,
              weight: 'bold',
              size: 'xl'
            },
            {
              type: 'box',
              layout: 'baseline',
              margin: 'md',
              contents: [
                {
                  type: 'text',
                  text: 'Staked:',
                  size: 'sm',
                  color: '#999999',
                  flex: 0
                },
                {
                  type: 'text',
                  text: `${amount.toLocaleString()} KAIA`,
                  size: 'sm',
                  color: '#00D4AA',
                  weight: 'bold',
                  flex: 0
                }
              ]
            },
            {
              type: 'box',
              layout: 'baseline',
              contents: [
                {
                  type: 'text',
                  text: 'APY:',
                  size: 'sm',
                  color: '#999999',
                  flex: 0
                },
                {
                  type: 'text',
                  text: `${apy}%`,
                  size: 'sm',
                  color: '#00D4AA',
                  weight: 'bold',
                  flex: 0
                }
              ]
            }
          ]
        },
        footer: {
          type: 'box',
          layout: 'vertical',
          spacing: 'sm',
          contents: [
            {
              type: 'button',
              style: 'primary',
              height: 'sm',
              action: {
                type: 'uri',
                label: 'View Details',
                uri: `https://liff.line.me/${this.liffId}/circle/${circleName}`
              },
              color: '#00D4AA'
            },
            {
              type: 'button',
              style: 'link',
              height: 'sm',
              action: {
                type: 'uri',
                label: 'Invite Friends',
                uri: `https://liff.line.me/${this.liffId}/invite/${circleName}`
              }
            }
          ]
        }
      }
    };
  }

  createAchievementMessage(achievement: string, reward: number, nftImage?: string): FlexMessage {
    return {
      type: 'flex',
      altText: `Achievement Unlocked: ${achievement}`,
      contents: {
        type: 'bubble',
        body: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'text',
              text: '🏆 Achievement Unlocked!',
              weight: 'bold',
              size: 'lg',
              color: '#FFD700'
            },
            {
              type: 'text',
              text: achievement,
              size: 'md',
              margin: 'md',
              wrap: true
            },
            {
              type: 'separator',
              margin: 'lg'
            },
            {
              type: 'box',
              layout: 'horizontal',
              margin: 'lg',
              contents: [
                {
                  type: 'text',
                  text: 'Reward:',
                  flex: 0,
                  color: '#999999'
                },
                {
                  type: 'text',
                  text: `${reward} KAIA`,
                  color: '#00D4AA',
                  weight: 'bold',
                  align: 'end'
                }
              ]
            }
          ]
        },
        footer: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'button',
              action: {
                type: 'uri',
                label: 'Share Achievement',
                uri: `https://liff.line.me/${this.liffId}/share-achievement`
              },
              style: 'primary',
              color: '#00D4AA'
            }
          ]
        }
      }
    };
  }

  createReferralInviteMessage(inviterName: string, bonus: number, circleId: string): FlexMessage {
    return {
      type: 'flex',
      altText: `${inviterName} invited you to ChinguStake!`,
      contents: {
        type: 'bubble',
        hero: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'text',
              text: '💎 You\'re Invited!',
              size: 'xl',
              weight: 'bold',
              color: '#FFFFFF',
              align: 'center'
            },
            {
              type: 'text',
              text: `${inviterName} wants you to join ChinguStake`,
              size: 'sm',
              color: '#FFFFFF',
              align: 'center',
              margin: 'md'
            }
          ],
          backgroundColor: '#00D4AA',
          paddingAll: '20px'
        },
        body: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'text',
              text: '🎁 Join Bonus',
              size: 'lg',
              weight: 'bold',
              margin: 'md'
            },
            {
              type: 'text',
              text: `Get ${bonus} KAIA when you stake!`,
              size: 'sm',
              color: '#999999',
              margin: 'sm'
            },
            {
              type: 'box',
              layout: 'horizontal',
              margin: 'lg',
              contents: [
                {
                  type: 'box',
                  layout: 'vertical',
                  contents: [
                    {
                      type: 'text',
                      text: 'No Gas Fees',
                      size: 'xs',
                      align: 'center'
                    }
                  ],
                  flex: 1
                },
                {
                  type: 'box',
                  layout: 'vertical',
                  contents: [
                    {
                      type: 'text',
                      text: 'Social Staking',
                      size: 'xs',
                      align: 'center'
                    }
                  ],
                  flex: 1
                },
                {
                  type: 'box',
                  layout: 'vertical',
                  contents: [
                    {
                      type: 'text',
                      text: 'Daily Rewards',
                      size: 'xs',
                      align: 'center'
                    }
                  ],
                  flex: 1
                }
              ]
            }
          ]
        },
        footer: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'button',
              action: {
                type: 'uri',
                label: 'Join Now',
                uri: `https://liff.line.me/${this.liffId}/join/${circleId}?ref=${inviterName}`
              },
              style: 'primary',
              color: '#00D4AA',
              height: 'md'
            }
          ]
        }
      }
    };
  }
}

export const liffService = new LiffService();