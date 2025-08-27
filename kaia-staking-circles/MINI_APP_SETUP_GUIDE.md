# LINE Mini App Complete Setup Guide

## ⚠️ Important: Your Credentials

Your channel credentials have been securely stored in the `.env` file:
- **Channel ID**: 2008000120
- **Channel Secret**: Stored securely (never commit to git!)

## Understanding LINE Mini App Structure

When you create a LINE Mini App channel, LINE automatically creates **3 internal channels**:

1. **Developing** - For local development
2. **Review** - For testing before submission
3. **Published** - For production after approval

Each channel has its own **LIFF ID** that you need to configure.

## 🔐 Security Configuration

### Already Done:
✅ Channel credentials stored in `.env` file
✅ `.gitignore` configured to never commit secrets
✅ Channel secret only referenced in environment variables
✅ Configuration module created (`src/config/lineConfig.ts`)

### ⚠️ CRITICAL: Next Steps You Must Do

## 1. Get Your LIFF IDs from LINE Developer Console

1. Go to [LINE Developer Console](https://developers.line.biz/console/)
2. Select your provider
3. Click on your Mini App channel (ID: 2008000120)
4. Navigate to the **"LIFF"** tab
5. You'll see 3 LIFF apps:
   - **Developing** - Copy this LIFF ID
   - **Review** - Copy this LIFF ID  
   - **Published** - Copy this LIFF ID

## 2. Add LIFF IDs to Your .env File

Open your `.env` file and replace the placeholder values:

```bash
# Replace these with your actual LIFF IDs from LINE Console
VITE_LIFF_ID_DEVELOP=1234567890-AbCdEfGh    # Your Developing LIFF ID
VITE_LIFF_ID_REVIEW=1234567890-IjKlMnOp     # Your Review LIFF ID
VITE_LIFF_ID_PUBLISHED=1234567890-QrStUvWx  # Your Published LIFF ID
```

## 3. Set Endpoint URLs in LINE Console

For each LIFF app (Developing, Review, Published):

1. Click on the LIFF app
2. Set the **Endpoint URL**:
   - **Developing**: `https://localhost:3000` (or ngrok URL for testing)
   - **Review**: Your staging URL
   - **Published**: Your production URL
3. Set **LIFF app size**: Full
4. Set **Scopes**: Check ✅ profile, ✅ openid

## 4. Environment-Based Configuration

The app automatically selects the correct LIFF ID based on `VITE_APP_ENV`:

```bash
# In .env for development
VITE_APP_ENV=develop

# For review/staging
VITE_APP_ENV=review

# For production
VITE_APP_ENV=published
```

## 5. Testing Your Mini App

### Local Development
```bash
cd kaia-staking-circles
npm install
npm run dev
```

### Testing in LINE App (with ngrok)
```bash
# Terminal 1
npm run dev

# Terminal 2
npx ngrok http 3000
```

Then:
1. Copy the ngrok HTTPS URL (e.g., `https://abc123.ngrok.io`)
2. Update the **Developing** LIFF app endpoint URL in LINE Console
3. Access in LINE app using the LIFF URL shown in console

## 6. How the App Works

### Initialization Flow:
1. App reads environment to determine which LIFF ID to use
2. Initializes LIFF SDK with appropriate ID
3. Detects if running in LINE app
4. Automatically gets user profile (no login needed)
5. Detects language preference

### Key Features:
- **No login button** - Users are auto-authenticated in Mini Apps
- **Language auto-detection** - From LINE app settings
- **Profile access** - Automatic when in LINE app
- **Share functionality** - Share to LINE friends

## 7. API Integration (Backend)

The channel secret should **NEVER** be used in frontend code. It's only for backend API calls:

```javascript
// Backend only - Never in frontend!
const channelSecret = process.env.LINE_CHANNEL_SECRET;
```

## 8. Security Checklist

✅ **Never commit `.env` to git**
✅ **Channel secret only on backend**
✅ **Use environment variables for all credentials**
✅ **Different LIFF IDs for each environment**
✅ **HTTPS required for production**

## 9. Common Issues

### "LIFF ID not configured" Error
- You need to add your LIFF IDs to the `.env` file
- Get them from LINE Developer Console > Your Channel > LIFF tab

### App not loading in LINE
- Check endpoint URL matches your deployment
- Ensure HTTPS is enabled
- Verify LIFF ID is correct for environment

### User profile not showing
- Normal in external browser
- Only works when opened in LINE app
- Check scopes include "profile"

## 10. Deployment Steps

### For Staging (Review)
1. Set `VITE_APP_ENV=review` in `.env.production`
2. Build: `npm run build`
3. Deploy to staging server
4. Update Review LIFF endpoint in LINE Console

### For Production (Published)
1. Set `VITE_APP_ENV=published` in `.env.production`
2. Build: `npm run build`
3. Deploy to production server
4. Update Published LIFF endpoint in LINE Console
5. Submit for LINE review

## File Structure Summary

```
kaia-staking-circles/
├── .env                    # Your secrets (git ignored)
├── .env.example           # Template for others
├── .gitignore            # Ensures secrets aren't committed
├── src/
│   ├── config/
│   │   └── lineConfig.ts # Central config (no secrets)
│   ├── hooks/
│   │   └── useMiniApp.ts # Mini App initialization
│   └── App.tsx           # Main app component
```

## Next Steps

1. ✅ Get your LIFF IDs from LINE Console
2. ✅ Add them to `.env` file
3. ✅ Test locally with `npm run dev`
4. ✅ Deploy and test in LINE app
5. ✅ Add your backend API
6. ✅ Implement KAIA staking features

Your Mini App is now properly configured with secure credential management!