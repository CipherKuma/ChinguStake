import { createPublicClient, createWalletClient, http, custom, defineChain } from 'viem';

// Define Kaia Mainnet
export const kaiaMainnet = defineChain({
  id: 8217,
  name: 'Kaia Mainnet',
  nativeCurrency: { name: 'KAIA', symbol: 'KAIA', decimals: 18 },
  rpcUrls: {
    default: {
      http: ['https://public-en-baobab.klaytn.net'],
    },
    public: {
      http: ['https://public-en-baobab.klaytn.net'],
    },
  },
  blockExplorers: {
    default: {
      name: 'KlaytnScope',
      url: 'https://scope.klaytn.com',
    },
  },
  testnet: false,
});

// Define Kaia Testnet (Kairos)
export const kaiaTestnet = defineChain({
  id: 1001,
  name: 'Kaia Kairos Testnet',
  nativeCurrency: { name: 'KAIA', symbol: 'KAIA', decimals: 18 },
  rpcUrls: {
    default: {
      http: ['https://public-en-kairos.node.kaia.io'],
    },
    public: {
      http: ['https://public-en-kairos.node.kaia.io'],
    },
  },
  blockExplorers: {
    default: {
      name: 'KlaytnScope Testnet',
      url: 'https://kairos.kaiascope.com',
    },
  },
  testnet: true,
});

// Get the current chain based on environment
export const currentChain = process.env.NODE_ENV === 'production' ? kaiaMainnet : kaiaTestnet;

// Public client for reading blockchain data
export const publicClient = createPublicClient({
  chain: currentChain,
  transport: http(),
});

// Create wallet client - this will be initialized when user connects wallet
export const createWalletClientForBrowser = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return createWalletClient({
      chain: currentChain,
      transport: custom(window.ethereum),
    });
  }
  return null;
};

// Chain configuration export for easy switching
export const chains = {
  mainnet: kaiaMainnet,
  testnet: kaiaTestnet,
};

// RPC URLs
export const rpcUrls = {
  mainnet: 'https://public-en-baobab.klaytn.net',
  testnet: 'https://public-en-kairos.node.kaia.io',
};

// Block explorer URLs  
export const explorerUrls = {
  mainnet: 'https://scope.klaytn.com',
  testnet: 'https://kairos.kaiascope.com',
};