# DApp Portal SDK Integration Guide

This guide explains how to set up and use LINE's built-in Kaia wallet in ChinguStake through the DApp Portal SDK.

## Overview

The DApp Portal SDK allows LINE Mini Apps to integrate with LINE's built-in Kaia wallet, providing:
- **Gas-free transactions**: All transactions are sponsored (gasless for users)
- **Automatic wallet**: LINE users automatically get a Kaia wallet without private key management
- **Multi-platform support**: Same wallet works across LINE app and web browsers
- **Native integration**: Seamless integration with LINE ecosystem

## Prerequisites

1. **LINE Developer Account**: [https://developers.line.biz/](https://developers.line.biz/)
2. **DApp Portal Registration**: [https://docs.dappportal.io/](https://docs.dappportal.io/)
3. **LIFF App**: LINE Front-end Framework application
4. **Kaia Testnet/Mainnet**: Access to Kaia blockchain

## Setup Steps

### 1. Register with DApp Portal

1. Visit [DApp Portal Console](https://console.dappportal.io/)
2. Sign up/Login with your LINE Developer account
3. Create a new DApp project
4. Get your **Client ID** and **Client Secret**
5. Configure your domain/origin URLs

### 2. Environment Configuration

Create a `.env` file in your project root:

```bash
# Copy from .env.example
cp .env.example .env
```

Fill in your credentials:

```env
# DApp Portal SDK Configuration
VITE_DAPP_PORTAL_CLIENT_ID=your_client_id_here
VITE_DAPP_PORTAL_CLIENT_SECRET=your_client_secret_here

# Kaia Network Configuration
VITE_KAIA_CHAIN_ID=8217  # Mainnet (or 1001 for testnet)

# LIFF Configuration
VITE_LIFF_ID=your_liff_id_here
```

### 3. LIFF App Setup

1. Create a LIFF app in LINE Developers Console
2. Set the endpoint URL to your app domain
3. Enable required scopes: `profile`, `openid`
4. Configure size: `full` or `tall` for wallet functionality

### 4. Domain Verification

In DApp Portal Console:
1. Add your domain to the whitelist
2. Verify domain ownership
3. Configure CORS settings if needed

## Code Integration

The integration is already implemented in the codebase:

### Key Files

- `src/services/dappPortalService.ts` - Core wallet service
- `src/contexts/WalletContext.tsx` - React context for wallet state
- `src/components/UI/WalletButton.tsx` - Wallet connection UI
- `src/components/Staking/StakeModal.tsx` - Transaction interface

### Wallet Connection Flow

1. **Initialize SDK**: Called after LIFF initialization
2. **Connect Wallet**: User clicks connect button
3. **Account Access**: Request access to user's Kaia wallet
4. **Transaction Signing**: Sign and send transactions
5. **Balance Updates**: Automatic balance refresh

### Example Usage

```tsx
import { useWallet } from '@/contexts/WalletContext';

function MyComponent() {
  const { 
    walletInfo, 
    balance, 
    connectWallet, 
    sendTransaction 
  } = useWallet();

  const handleStake = async () => {
    if (!walletInfo?.isConnected) {
      await connectWallet();
    }
    
    const txHash = await sendTransaction(
      '0xRecipientAddress', 
      100 // 100 KAIA
    );
  };

  return (
    <div>
      <p>Balance: {balance} KAIA</p>
      <button onClick={handleStake}>Stake</button>
    </div>
  );
}
```

## Testing

### Local Development

1. Use `localhost:3000` for testing
2. DApp Portal SDK supports localhost for development
3. Test wallet connection and basic transactions

### Browser Compatibility

The SDK automatically detects the environment:
- **LINE App**: Uses LIFF wallet (recommended)
- **Web Browser**: Falls back to extension wallets
- **Unsupported**: Shows guidance to use supported browsers

### Test Scenarios

1. **Wallet Connection**
   - Connect in LINE app
   - Connect in web browser
   - Handle connection rejection

2. **Transactions**
   - Send KAIA transactions
   - Handle gas estimation
   - Process transaction receipts

3. **Error Handling**
   - Network errors
   - Insufficient balance
   - User rejection

## Production Deployment

### Domain Configuration

1. Update DApp Portal with production domains
2. Configure proper CORS headers
3. Use HTTPS for all endpoints

### Environment Variables

```env
# Production settings
VITE_DAPP_PORTAL_CLIENT_ID=prod_client_id
VITE_KAIA_CHAIN_ID=8217  # Mainnet
VITE_LIFF_ID=prod_liff_id
```

### Security Considerations

1. **Client Secret**: Keep secure, use server-side if possible
2. **Domain Whitelist**: Only allow your production domains
3. **Transaction Validation**: Validate all transaction parameters
4. **Error Handling**: Don't expose sensitive error details

## Troubleshooting

### Common Issues

1. **"SDK not initialized"**
   - Check Client ID configuration
   - Ensure LIFF is initialized first
   - Verify environment variables

2. **"Browser not supported"**
   - Use supported browsers (Chrome, Safari, LINE)
   - Check DApp Portal browser compatibility

3. **"Domain not whitelisted"**
   - Add domain to DApp Portal console
   - Verify CORS configuration
   - Check protocol (https required for production)

4. **Transaction failures**
   - Check gas limits and fees
   - Verify recipient addresses
   - Ensure sufficient balance

### Debug Mode

Enable debug logging:

```tsx
// Add to your app initialization
if (process.env.NODE_ENV === 'development') {
  window.dappPortalDebug = true;
}
```

## API Reference

### DappPortalService Methods

- `init(clientId, clientSecret?, chainId?)` - Initialize SDK
- `connectWallet()` - Connect user wallet
- `getWalletInfo()` - Get wallet address and info
- `sendTransaction(tx)` - Send KAIA transaction
- `getBalance(address)` - Get KAIA balance
- `signMessage(message)` - Sign arbitrary message

### WalletContext State

- `walletInfo` - Current wallet information
- `balance` - KAIA balance string
- `isConnecting` - Connection status
- `connectWallet()` - Connection function
- `sendTransaction()` - Transaction function

## Support

- **DApp Portal Docs**: [https://docs.dappportal.io/](https://docs.dappportal.io/)
- **LINE Developers**: [https://developers.line.biz/](https://developers.line.biz/)
- **Kaia Documentation**: [https://docs.kaia.io/](https://docs.kaia.io/)

## Version Compatibility

- **DApp Portal SDK**: `^1.4.3`
- **LIFF SDK**: `^2.27.1`
- **Node.js**: `>=16.0.0`
- **React**: `^19.1.1`