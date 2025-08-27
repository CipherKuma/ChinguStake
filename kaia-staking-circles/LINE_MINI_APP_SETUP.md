# LINE Mini App Setup Guide

## Understanding Your Mini App ID

Based on your URL: `https://miniapp.line.me/2008000120-PpjgOBoe`

Your **Mini App ID** is: `2008000120-PpjgOBoe`

This is what you'll use in your application, NOT the channel ID or channel secret.

## Setup Instructions

### 1. Configure Environment Variables

Create a `.env` file in your project root:

```bash
# Your Mini App ID from the URL
VITE_MINI_APP_ID=2008000120-PpjgOBoe

# Your LINE Channel ID (for backend API calls if needed)
VITE_LINE_CHANNEL_ID=your-channel-id

# Other configurations
VITE_API_URL=https://api.example.com
VITE_KAIA_RPC_URL=https://public-en.node.kaia.io
```

### 2. Mini App vs LIFF Differences

**LINE Mini Apps** are different from LIFF apps:
- Mini Apps run at `miniapp.line.me/[app-id]`
- LIFF apps run at `liff.line.me/[liff-id]`
- Mini Apps have some API limitations
- Mini Apps are optimized for the LINE app experience

### 3. Testing Your Mini App

#### Local Development
```bash
cd kaia-staking-circles
npm install
npm run dev
```

#### Testing in LINE App
1. **Deploy to a public URL** (Mini Apps require HTTPS)
   - Use Vercel, Netlify, or any hosting service
   - Or use ngrok for temporary testing:
   ```bash
   npx ngrok http 3000
   ```

2. **Update your Mini App endpoint** in LINE Developer Console:
   - Go to your Mini App settings
   - Update the endpoint URL to your deployed URL
   - Save changes

3. **Access your Mini App**:
   - Open LINE app
   - Navigate to: `https://miniapp.line.me/2008000120-PpjgOBoe`
   - Or find it in LINE's Mini App section

### 4. Key Features for Mini Apps

The app has been configured with:

✅ **Mini App Detection**
- Automatically detects if running inside LINE
- Extracts Mini App ID from URL
- Shows appropriate UI based on context

✅ **User Authentication**
- Gets user profile when in LINE app
- No login button needed (automatic in Mini App)
- Fallback message when opened outside LINE

✅ **Language Detection**
- Auto-detects from LINE app language
- Falls back to browser language
- Manual language switcher available

✅ **Mini App Specific APIs**
- Share to LINE friends
- Close Mini App window
- Open external links

### 5. API Limitations in Mini Apps

Some LIFF APIs may not work in Mini Apps:
- `liff.login()` - Not needed, users are already authenticated
- `liff.logout()` - Not applicable in Mini App context
- `shareTargetPicker` - May have limitations

### 6. Development Tips

#### Check if in Mini App
```typescript
const { isInClient } = useMiniApp();
if (isInClient) {
  // Running inside LINE app
} else {
  // Running in external browser
}
```

#### Get User Info
```typescript
const { user } = useMiniApp();
// user.displayName, user.pictureUrl, user.locale
```

#### Share Content
```typescript
const { shareMessage } = useMiniApp();
await shareMessage('Check out my staking circle!');
```

### 7. Deployment Checklist

- [ ] Set production Mini App ID in `.env`
- [ ] Build for production: `npm run build`
- [ ] Deploy to HTTPS URL
- [ ] Update endpoint in LINE Console
- [ ] Test in LINE app
- [ ] Verify language detection works
- [ ] Check user profile loading
- [ ] Test sharing functionality

### 8. Project Structure for Mini App

```
src/
├── hooks/
│   ├── useMiniApp.ts        # Mini App specific logic
│   └── useLanguageDetection.ts
├── components/
│   └── [Ready for your Mini App features]
└── App.tsx                   # Main app with Mini App detection
```

## Common Issues & Solutions

### Mini App not loading
- Ensure HTTPS is enabled
- Check endpoint URL in LINE Console
- Verify Mini App ID matches

### User profile not showing
- This is normal in development
- Profile only available when opened in LINE app
- Test with actual Mini App URL

### Language not detected
- Language detection only works in LINE app
- Falls back to browser language outside LINE
- Manual switcher always available

## Next Steps

1. **Deploy your app** to a public HTTPS URL
2. **Update the endpoint** in LINE Developer Console
3. **Test in LINE app** using your Mini App URL
4. **Add KAIA blockchain** integration
5. **Implement backend API** for data persistence

Your Mini App is ready for development! The main difference from LIFF is that users don't need to explicitly login - they're already authenticated when they open your Mini App in LINE.