import { 
  formatEther, 
  parseEther,
  Address,
  WalletClient,
} from 'viem';
import { publicClient, currentChain, createWalletClientForBrowser } from '@/config/viemConfig';
import { contracts, stakingContractAbi, circleContractAbi } from '@/config/contracts';

export interface WalletInfo {
  address: Address;
  balance: string;
  chainId: number;
  isConnected: boolean;
}

export interface StakeTransactionParams {
  circleId: number;
  amount: string; // in KAIA
}

export interface ContractCallResult {
  hash: Address;
  success: boolean;
  error?: string;
}

class WalletService {
  private walletClient: WalletClient | null = null;
  private account: Address | null = null;
  private isInitialized = false;

  /**
   * Check if browser has ethereum provider (MetaMask, etc.)
   */
  isWalletAvailable(): boolean {
    return typeof window !== 'undefined' && 
           typeof window.ethereum !== 'undefined';
  }

  /**
   * Get list of available wallet providers
   */
  getAvailableWallets(): string[] {
    if (!this.isWalletAvailable()) return [];
    
    const wallets: string[] = [];
    
    // Check for MetaMask
    if (window.ethereum?.isMetaMask) {
      wallets.push('MetaMask');
    }
    
    // Check for other wallets
    if (window.ethereum && !window.ethereum.isMetaMask) {
      wallets.push('Browser Wallet');
    }
    
    return wallets.length > 0 ? wallets : ['Unknown Wallet'];
  }

  /**
   * Connect to browser wallet
   */
  async connectWallet(): Promise<WalletInfo | null> {
    if (!this.isWalletAvailable()) {
      throw new Error('No wallet provider found. Please install MetaMask or another Web3 wallet.');
    }

    try {
      // Create wallet client
      this.walletClient = createWalletClientForBrowser();
      
      if (!this.walletClient) {
        throw new Error('Failed to create wallet client');
      }

      // Request account access
      const accounts = await this.walletClient.requestAddresses();
      
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found');
      }

      this.account = accounts[0];
      
      // Switch to Kaia network if needed
      await this.switchToKaiaNetwork();
      
      // Get wallet info
      const walletInfo = await this.getWalletInfo();
      
      this.isInitialized = true;
      console.log('Wallet connected:', this.account);
      
      return walletInfo;
    } catch (error: any) {
      console.error('Wallet connection failed:', error);
      
      // Handle user rejection
      if (error.code === 4001) {
        throw new Error('User rejected connection request');
      }
      
      // Handle network errors
      if (error.code === -32002) {
        throw new Error('Connection request already pending');
      }
      
      throw error;
    }
  }

  /**
   * Disconnect wallet
   */
  async disconnectWallet(): Promise<void> {
    this.walletClient = null;
    this.account = null;
    this.isInitialized = false;
    console.log('Wallet disconnected');
  }

  /**
   * Get current wallet information
   */
  async getWalletInfo(): Promise<WalletInfo | null> {
    if (!this.account || !this.walletClient) {
      return null;
    }

    try {
      // Get balance
      const balance = await publicClient.getBalance({ 
        address: this.account 
      });
      
      // Get chain ID
      const chainId = await this.walletClient.getChainId();

      return {
        address: this.account,
        balance: formatEther(balance),
        chainId,
        isConnected: true,
      };
    } catch (error) {
      console.error('Failed to get wallet info:', error);
      return null;
    }
  }

  /**
   * Get current account address
   */
  getAccount(): Address | null {
    return this.account;
  }

  /**
   * Check if wallet is connected
   */
  isConnected(): boolean {
    return this.isInitialized && this.account !== null && this.walletClient !== null;
  }

  /**
   * Switch to Kaia network
   */
  async switchToKaiaNetwork(): Promise<void> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    try {
      // Try to switch to Kaia network
      await this.walletClient.switchChain({ id: currentChain.id });
    } catch (error: any) {
      // If network not added, add it
      if (error.code === 4902) {
        await this.addKaiaNetwork();
        // Try switching again
        await this.walletClient.switchChain({ id: currentChain.id });
      } else {
        throw error;
      }
    }
  }

  /**
   * Add Kaia network to wallet
   */
  private async addKaiaNetwork(): Promise<void> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const chainData = {
      id: currentChain.id,
      name: currentChain.name,
      network: currentChain.name.toLowerCase(),
      nativeCurrency: currentChain.nativeCurrency,
      rpcUrls: {
        public: currentChain.rpcUrls.public,
        default: currentChain.rpcUrls.default,
      },
      blockExplorers: {
        default: currentChain.blockExplorers.default,
      },
    };

    await this.walletClient.addChain({ chain: chainData });
  }

  /**
   * Send native KAIA transaction
   */
  async sendTransaction(to: Address, value: string): Promise<Address> {
    if (!this.walletClient || !this.account) {
      throw new Error('Wallet not connected');
    }

    try {
      const valueInWei = parseEther(value);
      
      const hash = await this.walletClient.sendTransaction({
        account: this.account,
        to,
        value: valueInWei,
        chain: currentChain,
      });

      console.log('Transaction sent:', hash);
      return hash;
    } catch (error: any) {
      console.error('Transaction failed:', error);
      
      if (error.code === 4001) {
        throw new Error('User rejected transaction');
      }
      
      throw error;
    }
  }

  /**
   * Stake KAIA in a circle
   */
  async stakeInCircle(circleId: number, amount: string): Promise<ContractCallResult> {
    if (!this.walletClient || !this.account) {
      throw new Error('Wallet not connected');
    }

    try {
      const valueInWei = parseEther(amount);

      // Simulate the transaction first
      const { request } = await publicClient.simulateContract({
        account: this.account,
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'stake',
        args: [BigInt(circleId), valueInWei],
        value: valueInWei,
      });

      // Execute the transaction
      const hash = await this.walletClient.writeContract(request);

      console.log('Stake transaction sent:', hash);
      return { hash, success: true };
    } catch (error: any) {
      console.error('Stake transaction failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.code === 4001) {
        errorMessage = 'User rejected transaction';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        hash: '0x' as Address, 
        success: false, 
        error: errorMessage 
      };
    }
  }

  /**
   * Unstake KAIA from a circle
   */
  async unstakeFromCircle(circleId: number, amount: string): Promise<ContractCallResult> {
    if (!this.walletClient || !this.account) {
      throw new Error('Wallet not connected');
    }

    try {
      const valueInWei = parseEther(amount);

      // Simulate the transaction first
      const { request } = await publicClient.simulateContract({
        account: this.account,
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'unstake',
        args: [BigInt(circleId), valueInWei],
      });

      // Execute the transaction
      const hash = await this.walletClient.writeContract(request);

      console.log('Unstake transaction sent:', hash);
      return { hash, success: true };
    } catch (error: any) {
      console.error('Unstake transaction failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.code === 4001) {
        errorMessage = 'User rejected transaction';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        hash: '0x' as Address, 
        success: false, 
        error: errorMessage 
      };
    }
  }

  /**
   * Claim staking rewards
   */
  async claimRewards(): Promise<ContractCallResult> {
    if (!this.walletClient || !this.account) {
      throw new Error('Wallet not connected');
    }

    try {
      // Simulate the transaction first
      const { request } = await publicClient.simulateContract({
        account: this.account,
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'claimRewards',
      });

      // Execute the transaction
      const hash = await this.walletClient.writeContract(request);

      console.log('Claim rewards transaction sent:', hash);
      return { hash, success: true };
    } catch (error: any) {
      console.error('Claim rewards failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.code === 4001) {
        errorMessage = 'User rejected transaction';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        hash: '0x' as Address, 
        success: false, 
        error: errorMessage 
      };
    }
  }

  /**
   * Create a new circle
   */
  async createCircle(name: string, minStake: string, maxMembers: number): Promise<ContractCallResult> {
    if (!this.walletClient || !this.account) {
      throw new Error('Wallet not connected');
    }

    try {
      const minStakeInWei = parseEther(minStake);

      // Simulate the transaction first
      const { request } = await publicClient.simulateContract({
        account: this.account,
        address: contracts.circleContract,
        abi: circleContractAbi,
        functionName: 'createCircle',
        args: [name, minStakeInWei, BigInt(maxMembers)],
      });

      // Execute the transaction
      const hash = await this.walletClient.writeContract(request);

      console.log('Create circle transaction sent:', hash);
      return { hash, success: true };
    } catch (error: any) {
      console.error('Create circle failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.code === 4001) {
        errorMessage = 'User rejected transaction';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        hash: '0x' as Address, 
        success: false, 
        error: errorMessage 
      };
    }
  }

  /**
   * Join a circle
   */
  async joinCircle(circleId: number): Promise<ContractCallResult> {
    if (!this.walletClient || !this.account) {
      throw new Error('Wallet not connected');
    }

    try {
      // Simulate the transaction first
      const { request } = await publicClient.simulateContract({
        account: this.account,
        address: contracts.circleContract,
        abi: circleContractAbi,
        functionName: 'joinCircle',
        args: [BigInt(circleId)],
      });

      // Execute the transaction
      const hash = await this.walletClient.writeContract(request);

      console.log('Join circle transaction sent:', hash);
      return { hash, success: true };
    } catch (error: any) {
      console.error('Join circle failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.code === 4001) {
        errorMessage = 'User rejected transaction';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        hash: '0x' as Address, 
        success: false, 
        error: errorMessage 
      };
    }
  }

  /**
   * Get user's staked amount in a circle
   */
  async getStakedAmountInCircle(circleId: number): Promise<string> {
    if (!this.account) return '0';

    try {
      const result = await publicClient.readContract({
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'getUserStakeInCircle',
        args: [this.account, BigInt(circleId)],
      });

      return formatEther(result as bigint);
    } catch (error) {
      console.error('Failed to get staked amount:', error);
      return '0';
    }
  }

  /**
   * Get user's pending rewards
   */
  async getPendingRewards(): Promise<string> {
    if (!this.account) return '0';

    try {
      const result = await publicClient.readContract({
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'getPendingRewards',
        args: [this.account],
      });

      return formatEther(result as bigint);
    } catch (error) {
      console.error('Failed to get pending rewards:', error);
      return '0';
    }
  }

  /**
   * Get user's circles
   */
  async getUserCircles(): Promise<number[]> {
    if (!this.account) return [];

    try {
      const result = await publicClient.readContract({
        address: contracts.circleContract,
        abi: circleContractAbi,
        functionName: 'getUserCircles',
        args: [this.account],
      });

      return (result as bigint[]).map(id => Number(id));
    } catch (error) {
      console.error('Failed to get user circles:', error);
      return [];
    }
  }

  /**
   * Wait for transaction confirmation
   */
  async waitForTransaction(hash: Address): Promise<boolean> {
    try {
      const receipt = await publicClient.waitForTransactionReceipt({ 
        hash,
        timeout: 60_000, // 60 seconds
      });
      
      return receipt.status === 'success';
    } catch (error) {
      console.error('Transaction confirmation failed:', error);
      return false;
    }
  }

  /**
   * Set up wallet event listeners
   */
  setupEventListeners(callbacks: {
    onAccountsChanged?: (accounts: Address[]) => void;
    onChainChanged?: (chainId: number) => void;
    onDisconnect?: () => void;
  }): void {
    if (!window.ethereum) return;

    // Listen for account changes
    if (callbacks.onAccountsChanged) {
      window.ethereum.on('accountsChanged', callbacks.onAccountsChanged);
    }

    // Listen for chain changes
    if (callbacks.onChainChanged) {
      window.ethereum.on('chainChanged', (chainId: string) => {
        callbacks.onChainChanged!(parseInt(chainId, 16));
      });
    }

    // Listen for disconnection
    if (callbacks.onDisconnect) {
      window.ethereum.on('disconnect', callbacks.onDisconnect);
    }
  }

  /**
   * Remove event listeners
   */
  removeEventListeners(): void {
    if (!window.ethereum) return;

    window.ethereum.removeAllListeners('accountsChanged');
    window.ethereum.removeAllListeners('chainChanged');
    window.ethereum.removeAllListeners('disconnect');
  }
}

export const walletService = new WalletService();