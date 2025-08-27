# Setup Commands for KAIA Staking Circles

## Complete Setup Process

### 1. Initial Setup
```bash
# Navigate to project directory
cd kaia-staking-circles

# Install all dependencies
npm install

# Create environment file
cp .env.example .env
```

### 2. Configure LINE LIFF

1. Visit [LINE Developer Console](https://developers.line.biz/)
2. Create a new LIFF app with these settings:
   - Size: Full
   - Endpoint URL: `https://your-domain.com` (or `http://localhost:3000` for development)
   - Scopes: Select `profile` and `openid`
3. Copy the LIFF ID from the console
4. Add it to your `.env` file:
```
VITE_LIFF_ID=your-liff-id-here
```

### 3. Run Development Server
```bash
npm run dev
```
Visit http://localhost:3000

### 4. Build for Production
```bash
npm run build
```

### 5. Test in LINE App

For development testing:
1. Use ngrok to create a tunnel:
```bash
npx ngrok http 3000
```

2. Update your LIFF endpoint URL in LINE Console to the ngrok URL
3. Open the LIFF URL in LINE app: `https://liff.line.me/YOUR-LIFF-ID`

## Available Scripts

```bash
# Development
npm run dev          # Start Vite dev server on port 3000

# Build
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint (when configured)
```

## Project Structure Summary

```
kaia-staking-circles/
├── src/
│   ├── components/      # React components
│   │   ├── Circle/      # Circle management
│   │   ├── Layout/      # App layout
│   │   └── UI/          # Reusable UI
│   ├── hooks/           # Custom React hooks
│   ├── utils/           # Utilities
│   ├── locales/         # i18n translations
│   ├── styles/          # CSS and themes
│   └── types/           # TypeScript types
├── public/              # Static assets
├── index.html           # Entry HTML
└── vite.config.ts       # Vite configuration
```

## Key Features Implemented

✅ **Multi-language Support**
- English, Korean (한국어), Japanese (日本語)
- Auto-detection from LINE app
- Language switcher in header

✅ **Cultural Design System**
- Korean theme with Taegukgi colors
- Japanese theme with minimalist design
- Dynamic theme switching per circle

✅ **LINE LIFF Integration**
- User authentication
- Profile integration
- Share functionality ready

✅ **TypeScript + React**
- Full type safety
- Modern React 18 features
- Vite for fast development

✅ **Responsive Design**
- Mobile-first approach
- Tailwind CSS utilities
- Cultural color palettes

## Troubleshooting

### LIFF not initializing
- Check LIFF ID in `.env` file
- Ensure app is served over HTTPS in production
- Verify LIFF app settings in LINE Console

### Language not detecting
- Check browser language settings
- Clear localStorage
- Manually select language from header

### Build errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node version: Should be 18+
- Verify all dependencies installed

## Next Steps

1. **Connect KAIA Blockchain**
   - Install web3 library
   - Add wallet connection
   - Implement staking contracts

2. **Add Backend API**
   - Set up REST/GraphQL API
   - Connect to database
   - Implement circle management

3. **Enhance Features**
   - Real-time updates
   - Push notifications
   - Advanced staking strategies

4. **Deploy to Production**
   - Choose hosting (Vercel, Netlify, AWS)
   - Set up CI/CD
   - Configure domain and SSL