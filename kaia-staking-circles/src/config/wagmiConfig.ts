import { createConfig, http } from 'wagmi';
import { injected, metaMask, walletConnect } from 'wagmi/connectors';
import { defineChain } from 'viem';

// Define Kaia Mainnet
export const kaiaMainnet = defineChain({
  id: 8217,
  name: 'Kaia Mainnet',
  nativeCurrency: { name: 'KAIA', symbol: 'KAIA', decimals: 18 },
  rpcUrls: {
    default: {
      http: ['https://public-en.node.kaia.io'],
    },
    public: {
      http: ['https://public-en.node.kaia.io'],
    },
  },
  blockExplorers: {
    default: {
      name: 'KaiaScope',
      url: 'https://kaiascope.com',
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
      name: 'KaiaScope Testnet',
      url: 'https://kairos.kaiascope.com',
    },
  },
  testnet: true,
});

// Select the appropriate chain based on environment
const selectedChain = process.env.NODE_ENV === 'production' ? kaiaMainnet : kaiaTestnet;

// Create Wagmi configuration
export const wagmiConfig = createConfig({
  chains: [selectedChain],
  connectors: [
    // Injected connector for browser wallets
    injected({
      target() {
        return {
          id: 'injected',
          name: 'Browser Wallet',
          provider: typeof window !== 'undefined' ? window.ethereum : undefined,
        };
      },
    }),
    
    // MetaMask specific connector
    metaMask({
      dappMetadata: {
        name: 'ChinguStake',
        url: typeof window !== 'undefined' ? window.location.origin : '',
      },
    }),
    
    // WalletConnect connector (optional, requires project ID)
    ...(process.env.VITE_WALLETCONNECT_PROJECT_ID ? [
      walletConnect({
        projectId: process.env.VITE_WALLETCONNECT_PROJECT_ID,
        showQrModal: true,
        metadata: {
          name: 'ChinguStake',
          description: 'Social Staking on Kaia',
          url: typeof window !== 'undefined' ? window.location.origin : '',
          icons: ['/chingustake.png'],
        },
      })
    ] : []),
  ],
  transports: {
    [kaiaMainnet.id]: http(),
    [kaiaTestnet.id]: http(),
  },
});

// Export the current chain
export const currentChain = selectedChain;