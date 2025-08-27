import { Address } from 'viem';
import deployments from '../../../../contracts/deployments/deployments.json';

// Determine network based on environment
const isTestnet = process.env.NEXT_PUBLIC_NETWORK === 'testnet' || process.env.NODE_ENV === 'development';
const network = isTestnet ? 'kaiaTestnet' : 'kaiaMainnet';
const deployment = deployments[network];

// Contract addresses from deployment
export const contracts = {
  // USDT Token contract
  usdtToken: deployment.contracts.USDT.address as Address,
  
  // Staking contract address
  stakingContract: deployment.contracts.StakingContract.address as Address,
  
  // Circle management contract  
  circleContract: deployment.contracts.CircleContract.address as Address,
} as const;

// USDT Token ABI
export const usdtAbi = [
  {
    inputs: [],
    name: 'name',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'mint',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'isMinter',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'transferFrom',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

// Staking Contract ABI (updated for USDT)
export const stakingContractAbi = [
  // Read functions
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'getStakedAmount',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'getPendingRewards',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }, { name: 'circleId', type: 'uint256' }],
    name: 'getUserStakeInCircle',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  
  // Write functions (non-payable for USDT)
  {
    inputs: [
      { name: 'circleId', type: 'uint256' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'stake',
    outputs: [],
    stateMutability: 'nonpayable', // Changed from payable
    type: 'function',
  },
  {
    inputs: [
      { name: 'circleId', type: 'uint256' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'unstake',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'claimRewards',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'user', type: 'address' },
      { indexed: true, name: 'circleId', type: 'uint256' },
      { indexed: false, name: 'amount', type: 'uint256' },
    ],
    name: 'Staked',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'user', type: 'address' },
      { indexed: true, name: 'circleId', type: 'uint256' },
      { indexed: false, name: 'amount', type: 'uint256' },
    ],
    name: 'Unstaked',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'user', type: 'address' },
      { indexed: false, name: 'amount', type: 'uint256' },
    ],
    name: 'RewardsClaimed',
    type: 'event',
  },
] as const;

// Circle Contract ABI
export const circleContractAbi = [
  // Read functions
  {
    inputs: [{ name: 'circleId', type: 'uint256' }],
    name: 'getCircleInfo',
    outputs: [
      { name: 'name', type: 'string' },
      { name: 'totalStaked', type: 'uint256' },
      { name: 'memberCount', type: 'uint256' },
      { name: 'minStake', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'user', type: 'address' }],
    name: 'getUserCircles',
    outputs: [{ name: '', type: 'uint256[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  
  // Write functions
  {
    inputs: [
      { name: 'name', type: 'string' },
      { name: 'minStake', type: 'uint256' },
      { name: 'maxMembers', type: 'uint256' },
    ],
    name: 'createCircle',
    outputs: [{ name: 'circleId', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'circleId', type: 'uint256' }],
    name: 'joinCircle',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'circleId', type: 'uint256' },
      { indexed: true, name: 'creator', type: 'address' },
      { indexed: false, name: 'name', type: 'string' },
    ],
    name: 'CircleCreated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'circleId', type: 'uint256' },
      { indexed: true, name: 'user', type: 'address' },
    ],
    name: 'UserJoinedCircle',
    type: 'event',
  },
] as const;

// USDT uses 6 decimals
export const USDT_DECIMALS = 6;

// Helper to format USDT amounts
export const formatUSDT = (amount: bigint): string => {
  const divisor = BigInt(10 ** USDT_DECIMALS);
  const whole = amount / divisor;
  const fraction = amount % divisor;
  const fractionStr = fraction.toString().padStart(USDT_DECIMALS, '0');
  return `${whole}.${fractionStr}`;
};

// Helper to parse USDT amounts
export const parseUSDT = (amount: string): bigint => {
  const [whole, fraction = ''] = amount.split('.');
  const paddedFraction = fraction.padEnd(USDT_DECIMALS, '0').slice(0, USDT_DECIMALS);
  const totalStr = whole + paddedFraction;
  return BigInt(totalStr);
};