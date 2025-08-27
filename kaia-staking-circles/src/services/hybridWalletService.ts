import DappPortalSDK from '@linenext/dapp-portal-sdk';
import { createPublicClient, createWalletClient, custom, http, type Address, type PublicClient, type WalletClient } from 'viem';
import liff from '@line/liff';

// DApp Portal Client ID from environment variable
const DAPP_PORTAL_CLIENT_ID = import.meta.env.VITE_DAPPPORTAL_CLIENT_ID || '';

export type WalletType = 'LINE' | 'Browser' | 'None';

export interface HybridWallet {
  type: WalletType;
  address: Address | null;
  isConnected: boolean;
  connect: () => Promise<Address>;
  disconnect: () => Promise<void>;
  getPublicClient: () => PublicClient;
  getWalletClient: () => Promise<WalletClient>;
  sendTransaction: (params: any) => Promise<Address>;
  signMessage: (message: string) => Promise<string>;
}

class HybridWalletService {
  private sdk: any = null;
  private walletProvider: any = null;
  private walletType: WalletType = 'None';
  private address: Address | null = null;
  private publicClient: PublicClient | null = null;
  private walletClient: WalletClient | null = null;
  
  /**
   * Detect the environment and initialize the appropriate wallet
   */
  async initialize(): Promise<void> {
    // Check if running in LINE Mini App
    const isInLINE = await this.checkIfInLINE();
    
    if (isInLINE) {
      await this.initializeDappPortal();
    } else if (window.ethereum) {
      await this.initializeBrowserWallet();
    } else {
      console.log('No wallet provider available');
      this.walletType = 'None';
    }
  }
  
  /**
   * Check if the app is running inside LINE
   */
  private async checkIfInLINE(): Promise<boolean> {
    try {
      // Check if LIFF is available and initialized
      if (typeof liff !== 'undefined' && liff.isInClient && liff.isInClient()) {
        return true;
      }
      
      // Alternative check: User agent
      const userAgent = navigator.userAgent.toLowerCase();
      return userAgent.includes('line');
    } catch {
      return false;
    }
  }
  
  /**
   * Initialize DApp Portal SDK for LINE wallet
   */
  private async initializeDappPortal(): Promise<void> {
    try {
      if (!DAPP_PORTAL_CLIENT_ID) {
        console.error('DApp Portal Client ID not configured. Please set VITE_DAPPPORTAL_CLIENT_ID in .env');
        throw new Error('DApp Portal Client ID not configured');
      }
      
      console.log('Initializing DApp Portal SDK...');
      this.sdk = await DappPortalSDK.init({ 
        clientId: DAPP_PORTAL_CLIENT_ID 
      });
      
      this.walletProvider = this.sdk.getWalletProvider();
      this.walletType = 'LINE';
      
      // Create Viem clients with DApp Portal provider
      const transport = custom(this.walletProvider);
      this.publicClient = createPublicClient({
        transport
      });
      
      console.log('DApp Portal SDK initialized successfully');
    } catch (error) {
      console.error('Failed to initialize DApp Portal:', error);
      throw error;
    }
  }
  
  /**
   * Initialize browser wallet (MetaMask, etc.)
   */
  private async initializeBrowserWallet(): Promise<void> {
    if (!window.ethereum) {
      throw new Error('No browser wallet found');
    }
    
    this.walletType = 'Browser';
    this.walletProvider = window.ethereum;
    
    // Create Viem clients with browser wallet provider
    const transport = custom(window.ethereum);
    this.publicClient = createPublicClient({
      transport
    });
  }
  
  /**
   * Connect wallet based on environment
   */
  async connect(): Promise<Address> {
    if (this.walletType === 'LINE') {
      return this.connectDappPortal();
    } else if (this.walletType === 'Browser') {
      return this.connectBrowserWallet();
    } else {
      throw new Error('No wallet provider available');
    }
  }
  
  /**
   * Connect LINE wallet via DApp Portal
   */
  private async connectDappPortal(): Promise<Address> {
    try {
      // Connect and sign in one step for better UX
      const message = 'Welcome to ChinguStake - Kaia Staking Platform';
      const [account, signature] = await this.walletProvider.request({
        method: 'kaia_connectAndSign',
        params: [message]
      });
      
      this.address = account as Address;
      
      // Create wallet client after connection
      const transport = custom(this.walletProvider);
      this.walletClient = createWalletClient({
        account: this.address,
        transport
      });
      
      return this.address;
    } catch (error) {
      console.error('Failed to connect DApp Portal wallet:', error);
      throw error;
    }
  }
  
  /**
   * Connect browser wallet
   */
  private async connectBrowserWallet(): Promise<Address> {
    try {
      const accounts = await window.ethereum!.request({ 
        method: 'eth_requestAccounts' 
      });
      
      this.address = accounts[0] as Address;
      
      // Create wallet client after connection
      const transport = custom(window.ethereum);
      this.walletClient = createWalletClient({
        account: this.address,
        transport
      });
      
      return this.address;
    } catch (error) {
      console.error('Failed to connect browser wallet:', error);
      throw error;
    }
  }
  
  /**
   * Disconnect wallet
   */
  async disconnect(): Promise<void> {
    this.address = null;
    this.walletClient = null;
    
    if (this.walletType === 'LINE') {
      // DApp Portal doesn't require explicit disconnect
      console.log('Disconnected from LINE wallet');
    } else if (this.walletType === 'Browser') {
      // Browser wallets don't have a standard disconnect method
      console.log('Disconnected from browser wallet');
    }
  }
  
  /**
   * Get wallet type
   */
  getWalletType(): WalletType {
    return this.walletType;
  }
  
  /**
   * Get connected address
   */
  getAddress(): Address | null {
    return this.address;
  }
  
  /**
   * Check if wallet is connected
   */
  isConnected(): boolean {
    return this.address !== null;
  }
  
  /**
   * Get public client for reading blockchain data
   */
  getPublicClient(): PublicClient {
    if (!this.publicClient) {
      // Create HTTP public client as fallback
      return createPublicClient({
        transport: http('https://public-en.node.kaia.io')
      });
    }
    return this.publicClient;
  }
  
  /**
   * Get wallet client for transactions
   */
  async getWalletClient(): Promise<WalletClient> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }
    return this.walletClient;
  }
  
  /**
   * Send transaction (works for both LINE and browser wallets)
   */
  async sendTransaction(params: any): Promise<Address> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }
    
    try {
      if (this.walletType === 'LINE') {
        // DApp Portal handles gas fees internally
        const txHash = await this.walletProvider.request({
          method: 'kaia_sendTransaction',
          params: [params]
        });
        return txHash as Address;
      } else {
        // Browser wallet transaction
        return await this.walletClient.sendTransaction(params);
      }
    } catch (error) {
      console.error('Transaction failed:', error);
      throw error;
    }
  }
  
  /**
   * Sign message
   */
  async signMessage(message: string): Promise<string> {
    if (!this.address) {
      throw new Error('Wallet not connected');
    }
    
    try {
      if (this.walletType === 'LINE') {
        const signature = await this.walletProvider.request({
          method: 'personal_sign',
          params: [message, this.address]
        });
        return signature;
      } else {
        const signature = await window.ethereum!.request({
          method: 'personal_sign',
          params: [message, this.address]
        });
        return signature as string;
      }
    } catch (error) {
      console.error('Failed to sign message:', error);
      throw error;
    }
  }
  
  /**
   * Get wallet info for display
   */
  getWalletInfo() {
    return {
      type: this.walletType,
      address: this.address,
      isConnected: this.isConnected(),
      displayType: this.walletType === 'LINE' ? 'LINE Wallet' : 
                   this.walletType === 'Browser' ? 'Browser Wallet' : 
                   'No Wallet'
    };
  }
}

// Export singleton instance
export const hybridWalletService = new HybridWalletService();