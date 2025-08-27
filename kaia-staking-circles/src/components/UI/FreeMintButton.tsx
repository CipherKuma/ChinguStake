import React, { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { contracts, usdtAbi } from '@/config/contracts';
import { Button } from './Button';
import { useTranslation } from 'react-i18next';

export const FreeMintButton: React.FC = () => {
  const { t } = useTranslation();
  const { address, isConnected } = useAccount();
  const [isMinting, setIsMinting] = useState(false);
  const [mintSuccess, setMintSuccess] = useState(false);

  const { 
    writeContract, 
    data: hash,
    isPending,
    error: writeError 
  } = useWriteContract();

  const { 
    isLoading: isConfirming,
    isSuccess: isConfirmed 
  } = useWaitForTransactionReceipt({
    hash,
  });

  const handleMint = async () => {
    if (!address || !isConnected) {
      alert('Please connect your wallet first!');
      return;
    }

    try {
      setIsMinting(true);
      setMintSuccess(false);

      // Mint 100 USDT (6 decimals)
      const mintAmount = parseUnits('100', 6);

      await writeContract({
        address: contracts.usdtToken,
        abi: usdtAbi,
        functionName: 'mint',
        args: [address, mintAmount],
      });

    } catch (error) {
      console.error('Mint error:', error);
      setIsMinting(false);
    }
  };

  React.useEffect(() => {
    if (isConfirmed) {
      setMintSuccess(true);
      setIsMinting(false);
      setTimeout(() => setMintSuccess(false), 5000); // Hide success message after 5 seconds
    }
  }, [isConfirmed]);

  React.useEffect(() => {
    if (writeError) {
      setIsMinting(false);
      console.error('Write contract error:', writeError);
    }
  }, [writeError]);

  // Show different states
  if (!isConnected) {
    return null;
  }

  if (mintSuccess) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-500 rounded-lg">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <span className="text-sm font-medium">100 USDT Minted!</span>
      </div>
    );
  }

  return (
    <Button
      onClick={handleMint}
      disabled={isMinting || isPending || isConfirming}
      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-200 shadow-lg hover:shadow-xl"
    >
      {isMinting || isPending || isConfirming ? (
        <div className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Minting...</span>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Get 100 Free USDT</span>
        </div>
      )}
    </Button>
  );
};

// Alternative simplified version for testnet only
export const TestnetMintButton: React.FC = () => {
  const { address, isConnected } = useAccount();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { writeContract } = useWriteContract();

  const handleTestnetMint = async () => {
    if (!isConnected || !address) {
      alert('Please connect your wallet first!');
      return;
    }

    setLoading(true);
    try {
      // Check if we're on testnet
      const isTestnet = process.env.NEXT_PUBLIC_NETWORK === 'testnet' || process.env.NODE_ENV === 'development';
      
      if (!isTestnet) {
        alert('Free minting is only available on testnet!');
        setLoading(false);
        return;
      }

      // Mint 100 USDT
      const mintAmount = parseUnits('100', 6);
      
      await writeContract({
        address: contracts.usdtToken,
        abi: usdtAbi,
        functionName: 'mint',
        args: [address, mintAmount],
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Minting failed:', error);
      alert('Minting failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) return null;

  return (
    <button
      onClick={handleTestnetMint}
      disabled={loading}
      className={`
        px-4 py-2 rounded-lg font-medium text-sm
        ${success 
          ? 'bg-green-500 text-white' 
          : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600'
        }
        disabled:opacity-50 disabled:cursor-not-allowed
        transition-all duration-200 shadow-md hover:shadow-lg
        flex items-center gap-2
      `}
    >
      {loading ? (
        <>
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Minting...</span>
        </>
      ) : success ? (
        <>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>Success!</span>
        </>
      ) : (
        <>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Get 100 Test USDT</span>
        </>
      )}
    </button>
  );
};