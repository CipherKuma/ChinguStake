# Browser Wallet Integration Guide

This guide explains how to set up and use browser extension wallets (MetaMask, etc.) with ChinguStake on the Kaia blockchain using Viem.

## Overview

The application now supports browser-based Web3 wallets including:
- **MetaMask**: Most popular browser extension wallet
- **Other EIP-1193 compatible wallets**: Any wallet that follows the standard
- **Smart Contract Integration**: Direct interaction with Kaia blockchain contracts
- **Gas Optimization**: Optimized for Kaia network's low gas fees

## Prerequisites

1. **Web3 Wallet**: MetaMask or compatible browser extension
2. **Kaia Network**: Wallet configured for Kaia blockchain
3. **Test KAIA**: Some KAIA tokens for transactions (testnet or mainnet)
4. **Smart Contracts**: Deployed staking and circle management contracts

## Wallet Setup

### 1. Install MetaMask

1. Visit [MetaMask.io](https://metamask.io/download/)
2. Install the browser extension
3. Create a new wallet or import existing one
4. Secure your seed phrase

### 2. Add Kaia Network

The app will automatically prompt to add Kaia network, or you can add it manually:

**Kaia Mainnet:**
- Network Name: `Kaia Mainnet`
- RPC URL: `https://public-en-baobab.klaytn.net`
- Chain ID: `8217`
- Currency Symbol: `KAIA`
- Block Explorer: `https://scope.klaytn.com`

**Kaia Testnet (Kairos):**
- Network Name: `Kaia Kairos Testnet`
- RPC URL: `https://public-en-kairos.node.kaia.io`
- Chain ID: `1001`
- Currency Symbol: `KAIA`
- Block Explorer: `https://kairos.kaiascope.com`

### 3. Get Test KAIA

For testnet development:
1. Visit [Kaia Testnet Faucet](https://kairos.wallet.kaia.io/faucet)
2. Request test KAIA tokens
3. Wait for confirmation

## Configuration

### 1. Environment Variables

Create a `.env` file:

```bash
# Copy from example
cp .env.example .env
```

Update with your values:

```env
# Use development for testnet, production for mainnet
NODE_ENV=development

# Your deployed smart contract addresses
VITE_STAKING_CONTRACT_ADDRESS=0xYourStakingContractAddress
VITE_CIRCLE_CONTRACT_ADDRESS=0xYourCircleContractAddress

# LIFF ID if using LINE features
VITE_LIFF_ID=your_liff_id_here

# Database configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Smart Contract Deployment

You'll need to deploy the following contracts:

**Staking Contract** (`contracts/StakingContract.sol`):
- Handles KAIA staking in circles
- Manages rewards distribution
- Tracks user stakes

**Circle Contract** (`contracts/CircleContract.sol`):
- Manages circle creation and membership
- Enforces circle rules and limits
- Tracks circle statistics

## Code Integration

### Key Components

**Wallet Service** (`src/services/walletService.ts`):
- Manages wallet connection and disconnection
- Handles transaction signing and submission
- Interacts with smart contracts using Viem

**Wallet Context** (`src/contexts/WalletContext.tsx`):
- React context for wallet state management
- Provides hooks for components
- Handles wallet events

**Viem Configuration** (`src/config/viemConfig.ts`):
- Network configuration for Kaia
- Public and wallet client setup
- Chain definitions

### Usage Examples

#### Connect Wallet
```tsx
import { useWallet } from '@/contexts/WalletContext';

function MyComponent() {
  const { connectWallet, walletInfo, isConnecting } = useWallet();

  return (
    <button onClick={connectWallet} disabled={isConnecting}>
      {walletInfo?.isConnected 
        ? `Connected: ${walletInfo.address}` 
        : 'Connect Wallet'
      }
    </button>
  );
}
```

#### Stake in Circle
```tsx
import { useWallet } from '@/contexts/WalletContext';

function StakeComponent() {
  const { stakeInCircle } = useWallet();

  const handleStake = async () => {
    const result = await stakeInCircle(1, '100'); // Circle ID 1, 100 KAIA
    
    if (result.success) {
      console.log('Stake successful:', result.hash);
    } else {
      console.error('Stake failed:', result.error);
    }
  };

  return <button onClick={handleStake}>Stake 100 KAIA</button>;
}
```

#### Check Balance
```tsx
import { useWallet } from '@/contexts/WalletContext';

function BalanceDisplay() {
  const { walletInfo } = useWallet();

  return (
    <div>
      Balance: {walletInfo?.balance || '0'} KAIA
    </div>
  );
}
```

## Smart Contract Interfaces

### Staking Contract ABI

```solidity
interface IStakingContract {
    function stake(uint256 circleId, uint256 amount) external payable;
    function unstake(uint256 circleId, uint256 amount) external;
    function claimRewards() external;
    function getStakedAmount(address user) external view returns (uint256);
    function getPendingRewards(address user) external view returns (uint256);
    function getUserStakeInCircle(address user, uint256 circleId) external view returns (uint256);
}
```

### Circle Contract ABI

```solidity
interface ICircleContract {
    function createCircle(string memory name, uint256 minStake, uint256 maxMembers) external returns (uint256);
    function joinCircle(uint256 circleId) external;
    function getCircleInfo(uint256 circleId) external view returns (string memory, uint256, uint256, uint256);
    function getUserCircles(address user) external view returns (uint256[] memory);
}
```

## Transaction Flow

### 1. Wallet Connection
1. User clicks "Connect Wallet"
2. MetaMask popup appears
3. User approves connection
4. App checks/adds Kaia network
5. Wallet info is stored in React context

### 2. Staking Transaction
1. User enters stake amount
2. App calls `simulateContract` to validate
3. User confirms transaction in MetaMask
4. App calls `writeContract` to execute
5. Transaction hash is returned
6. App waits for confirmation

### 3. Balance Updates
1. App periodically refreshes balance
2. Balance updates after transactions
3. Events are handled for account changes

## Testing

### Local Development

1. **Start Development Server**:
   ```bash
   npm run dev
   ```

2. **Connect Wallet**:
   - Open browser with MetaMask
   - Visit `localhost:5173`
   - Click "Connect Wallet"
   - Approve connection

3. **Test Network Switch**:
   - App should prompt to add Kaia network
   - Approve network addition
   - Switch to Kaia network

4. **Test Transactions**:
   - Try staking (will fail without deployed contracts)
   - Check error handling
   - Verify gas estimation

### Production Testing

1. **Deploy Smart Contracts**:
   - Deploy on Kaia testnet first
   - Update contract addresses in `.env`
   - Verify contract functionality

2. **End-to-End Testing**:
   - Test wallet connection
   - Test circle creation
   - Test staking and unstaking
   - Test rewards claiming

## Error Handling

### Common Issues

1. **"No wallet detected"**
   - User needs to install MetaMask
   - Show installation link

2. **"User rejected transaction"**
   - User cancelled in MetaMask
   - Allow retry

3. **"Network not supported"**
   - Prompt to add Kaia network
   - Auto-switch if possible

4. **"Insufficient balance"**
   - Check KAIA balance
   - Account for gas fees

### Error Recovery

```tsx
const { connectWallet } = useWallet();

const handleConnect = async () => {
  try {
    await connectWallet();
  } catch (error) {
    if (error.message.includes('rejected')) {
      // User cancelled - show gentle retry option
      setError('Connection cancelled. Click to try again.');
    } else if (error.message.includes('No wallet')) {
      // No wallet detected - show install link
      setError('Please install MetaMask to continue.');
    } else {
      // Other errors
      setError('Connection failed. Please try again.');
    }
  }
};
```

## Security Considerations

### Best Practices

1. **Contract Addresses**: Verify contract addresses are correct
2. **Transaction Validation**: Always simulate before executing
3. **Error Handling**: Don't expose sensitive error details
4. **Network Validation**: Ensure user is on correct network
5. **Balance Checks**: Validate sufficient balance before transactions

### User Safety

1. **Clear Messaging**: Explain what each transaction does
2. **Confirmation Steps**: Show transaction details before signing
3. **Gas Estimation**: Display estimated gas costs
4. **Network Status**: Show current network and connection state

## Troubleshooting

### Debug Mode

Enable debugging in development:

```typescript
// In your component
useEffect(() => {
  if (process.env.NODE_ENV === 'development') {
    console.log('Wallet Debug Mode Enabled');
    // Add debug listeners
  }
}, []);
```

### Network Issues

```bash
# Check if Kaia network is responding
curl -X POST https://public-en-kairos.node.kaia.io \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"kaia_blockNumber","params":[],"id":1}'
```

### Contract Verification

```bash
# Verify contract deployment
npx hardhat verify --network kaia-testnet <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

## Support Resources

- **Kaia Documentation**: [https://docs.kaia.io](https://docs.kaia.io)
- **Viem Documentation**: [https://viem.sh](https://viem.sh)
- **MetaMask Support**: [https://support.metamask.io](https://support.metamask.io)
- **Kaia Discord**: [Community Support](https://discord.gg/kaia)

## Version Compatibility

- **Viem**: `^2.36.0`
- **React**: `^19.1.1`
- **TypeScript**: `^5.9.2`
- **Node.js**: `>=16.0.0`