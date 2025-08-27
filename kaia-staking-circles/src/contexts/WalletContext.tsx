import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { type Address } from 'viem';
import { UserService } from '@/services/userService';
import { useApp } from './AppContext';
import { hybridWalletService, type WalletType } from '@/services/hybridWalletService';
import { contracts, stakingContractAbi, usdtAbi, formatUSDT, parseUSDT, USDT_DECIMALS } from '@/config/contracts';
import { currentChain } from '@/config/wagmiConfig';

interface WalletContextType {
  // Wallet state
  address: Address | undefined;
  isConnected: boolean;
  isConnecting: boolean;
  walletType: WalletType;
  
  // Balances
  kaiaBalance: string; // Native KAIA balance for gas
  usdtBalance: string; // USDT token balance for staking
  
  // Connection functions
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  
  // USDT functions
  approveUSDT: (amount: string) => Promise<{ hash: Address; success: boolean; error?: string }>;
  checkUSDTAllowance: () => Promise<string>;
  
  // Transaction functions (using USDT)
  stakeInCircle: (circleId: number, amount: string) => Promise<{ hash: Address; success: boolean; error?: string }>;
  unstakeFromCircle: (circleId: number, amount: string) => Promise<{ hash: Address; success: boolean; error?: string }>;
  claimRewards: () => Promise<{ hash: Address; success: boolean; error?: string }>;
  
  // Read functions
  getStakedAmount: (circleId: number) => Promise<string>;
  getPendingRewards: () => Promise<string>;
  
  // Refresh balances
  refreshBalances: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: React.ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const { user, setUser } = useApp();
  
  // Wallet state
  const [address, setAddress] = useState<Address | undefined>();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [walletType, setWalletType] = useState<WalletType>('None');
  
  // Balances
  const [kaiaBalance, setKaiaBalance] = useState('0');
  const [usdtBalance, setUsdtBalance] = useState('0');
  
  // Initialize hybrid wallet service on mount
  useEffect(() => {
    const initWallet = async () => {
      try {
        await hybridWalletService.initialize();
        const walletInfo = hybridWalletService.getWalletInfo();
        setWalletType(walletInfo.type);
        
        // Check if already connected
        if (walletInfo.isConnected && walletInfo.address) {
          setAddress(walletInfo.address);
          setIsConnected(true);
          await refreshBalances();
        }
      } catch (error) {
        console.error('Failed to initialize wallet:', error);
      }
    };
    
    initWallet();
  }, []);
  
  // Update user wallet address when connected
  useEffect(() => {
    const updateUserWallet = async () => {
      if (user && address && user.walletAddress !== address) {
        await UserService.updateWalletAddress(user.id, address);
        setUser({ ...user, walletAddress: address });
      }
    };
    
    updateUserWallet();
  }, [address, user, setUser]);
  
  // Refresh balances
  const refreshBalances = useCallback(async () => {
    if (!address) return;
    
    try {
      const publicClient = hybridWalletService.getPublicClient();
      
      // Get native KAIA balance
      const kaiaBalanceWei = await publicClient.getBalance({ address });
      setKaiaBalance((Number(kaiaBalanceWei) / 1e18).toFixed(4));
      
      // Get USDT balance
      const usdtBalanceRaw = await publicClient.readContract({
        address: contracts.usdtToken,
        abi: usdtAbi,
        functionName: 'balanceOf',
        args: [address],
      }) as bigint;
      
      setUsdtBalance(formatUSDT(usdtBalanceRaw));
    } catch (error) {
      console.error('Failed to refresh balances:', error);
    }
  }, [address]);
  
  // Connect wallet
  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      const connectedAddress = await hybridWalletService.connect();
      setAddress(connectedAddress);
      setIsConnected(true);
      
      const walletInfo = hybridWalletService.getWalletInfo();
      setWalletType(walletInfo.type);
      
      await refreshBalances();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  }, [refreshBalances]);
  
  // Disconnect wallet
  const disconnect = useCallback(async () => {
    try {
      await hybridWalletService.disconnect();
      setAddress(undefined);
      setIsConnected(false);
      setKaiaBalance('0');
      setUsdtBalance('0');
      
      // Clear user wallet address
      if (user && user.walletAddress) {
        setUser({ ...user, walletAddress: undefined });
      }
    } catch (error) {
      console.error('Failed to disconnect wallet:', error);
    }
  }, [user, setUser]);
  
  // Approve USDT spending
  const approveUSDT = useCallback(async (amount: string) => {
    if (!address) {
      return { hash: '0x' as Address, success: false, error: 'Wallet not connected' };
    }
    
    try {
      const walletClient = await hybridWalletService.getWalletClient();
      const publicClient = hybridWalletService.getPublicClient();
      
      const amountInUnits = parseUSDT(amount);
      
      // Simulate approval
      const { request } = await publicClient.simulateContract({
        account: address,
        address: contracts.usdtToken,
        abi: usdtAbi,
        functionName: 'approve',
        args: [contracts.stakingContract, amountInUnits],
      });
      
      // Execute approval
      const hash = await walletClient.writeContract(request);
      
      // Wait for transaction
      await publicClient.waitForTransactionReceipt({ hash });
      
      return { hash, success: true };
    } catch (error: any) {
      console.error('USDT approval failed:', error);
      return { 
        hash: '0x' as Address, 
        success: false, 
        error: error.message || 'Approval failed' 
      };
    }
  }, [address]);
  
  // Check USDT allowance
  const checkUSDTAllowance = useCallback(async (): Promise<string> => {
    if (!address) return '0';
    
    try {
      const publicClient = hybridWalletService.getPublicClient();
      
      const allowance = await publicClient.readContract({
        address: contracts.usdtToken,
        abi: usdtAbi,
        functionName: 'allowance',
        args: [address, contracts.stakingContract],
      }) as bigint;
      
      return formatUSDT(allowance);
    } catch (error) {
      console.error('Failed to check allowance:', error);
      return '0';
    }
  }, [address]);
  
  // Stake USDT in circle
  const stakeInCircle = useCallback(async (circleId: number, amount: string) => {
    if (!address) {
      return { hash: '0x' as Address, success: false, error: 'Wallet not connected' };
    }
    
    try {
      const walletClient = await hybridWalletService.getWalletClient();
      const publicClient = hybridWalletService.getPublicClient();
      
      const amountInUnits = parseUSDT(amount);
      
      // Check allowance first
      const allowance = await publicClient.readContract({
        address: contracts.usdtToken,
        abi: usdtAbi,
        functionName: 'allowance',
        args: [address, contracts.stakingContract],
      }) as bigint;
      
      // If allowance is insufficient, approve first
      if (allowance < amountInUnits) {
        const approvalResult = await approveUSDT(amount);
        if (!approvalResult.success) {
          return approvalResult;
        }
      }
      
      // Simulate staking transaction
      const { request } = await publicClient.simulateContract({
        account: address,
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'stake',
        args: [BigInt(circleId), amountInUnits],
      });
      
      // Execute staking transaction
      const hash = await walletClient.writeContract(request);
      
      // Wait for transaction
      await publicClient.waitForTransactionReceipt({ hash });
      
      // Refresh balances
      await refreshBalances();
      
      return { hash, success: true };
    } catch (error: any) {
      console.error('Stake transaction failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.message?.includes('rejected')) {
        errorMessage = 'User rejected transaction';
      } else if (error.shortMessage) {
        errorMessage = error.shortMessage;
      }
      
      return { hash: '0x' as Address, success: false, error: errorMessage };
    }
  }, [address, approveUSDT, refreshBalances]);
  
  // Unstake USDT from circle
  const unstakeFromCircle = useCallback(async (circleId: number, amount: string) => {
    if (!address) {
      return { hash: '0x' as Address, success: false, error: 'Wallet not connected' };
    }
    
    try {
      const walletClient = await hybridWalletService.getWalletClient();
      const publicClient = hybridWalletService.getPublicClient();
      
      const amountInUnits = parseUSDT(amount);
      
      // Simulate unstaking transaction
      const { request } = await publicClient.simulateContract({
        account: address,
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'unstake',
        args: [BigInt(circleId), amountInUnits],
      });
      
      // Execute unstaking transaction
      const hash = await walletClient.writeContract(request);
      
      // Wait for transaction
      await publicClient.waitForTransactionReceipt({ hash });
      
      // Refresh balances
      await refreshBalances();
      
      return { hash, success: true };
    } catch (error: any) {
      console.error('Unstake transaction failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.message?.includes('rejected')) {
        errorMessage = 'User rejected transaction';
      } else if (error.shortMessage) {
        errorMessage = error.shortMessage;
      }
      
      return { hash: '0x' as Address, success: false, error: errorMessage };
    }
  }, [address, refreshBalances]);
  
  // Claim rewards
  const claimRewards = useCallback(async () => {
    if (!address) {
      return { hash: '0x' as Address, success: false, error: 'Wallet not connected' };
    }
    
    try {
      const walletClient = await hybridWalletService.getWalletClient();
      const publicClient = hybridWalletService.getPublicClient();
      
      // Simulate claim transaction
      const { request } = await publicClient.simulateContract({
        account: address,
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'claimRewards',
      });
      
      // Execute claim transaction
      const hash = await walletClient.writeContract(request);
      
      // Wait for transaction
      await publicClient.waitForTransactionReceipt({ hash });
      
      // Refresh balances
      await refreshBalances();
      
      return { hash, success: true };
    } catch (error: any) {
      console.error('Claim rewards failed:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.message?.includes('rejected')) {
        errorMessage = 'User rejected transaction';
      } else if (error.shortMessage) {
        errorMessage = error.shortMessage;
      }
      
      return { hash: '0x' as Address, success: false, error: errorMessage };
    }
  }, [address, refreshBalances]);
  
  // Get staked amount
  const getStakedAmount = useCallback(async (circleId: number): Promise<string> => {
    if (!address) return '0';
    
    try {
      const publicClient = hybridWalletService.getPublicClient();
      
      const result = await publicClient.readContract({
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'getUserStakeInCircle',
        args: [address, BigInt(circleId)],
      }) as bigint;
      
      return formatUSDT(result);
    } catch (error) {
      console.error('Failed to get staked amount:', error);
      return '0';
    }
  }, [address]);
  
  // Get pending rewards
  const getPendingRewards = useCallback(async (): Promise<string> => {
    if (!address) return '0';
    
    try {
      const publicClient = hybridWalletService.getPublicClient();
      
      const result = await publicClient.readContract({
        address: contracts.stakingContract,
        abi: stakingContractAbi,
        functionName: 'getPendingRewards',
        args: [address],
      }) as bigint;
      
      return formatUSDT(result);
    } catch (error) {
      console.error('Failed to get pending rewards:', error);
      return '0';
    }
  }, [address]);
  
  // Auto-refresh balances every 30 seconds when connected
  useEffect(() => {
    if (!isConnected) return;
    
    const interval = setInterval(refreshBalances, 30000);
    return () => clearInterval(interval);
  }, [isConnected, refreshBalances]);
  
  const value: WalletContextType = {
    // Wallet state
    address,
    isConnected,
    isConnecting,
    walletType,
    
    // Balances
    kaiaBalance,
    usdtBalance,
    
    // Functions
    connect,
    disconnect,
    approveUSDT,
    checkUSDTAllowance,
    stakeInCircle,
    unstakeFromCircle,
    claimRewards,
    getStakedAmount,
    getPendingRewards,
    refreshBalances,
  };
  
  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};