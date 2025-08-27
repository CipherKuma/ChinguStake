# KAIA Staking Circles - LINE MiniDapp

A LINE MiniDapp for social KAIA staking circles with Korean and Japanese cultural elements.

## Features

- 🌏 Multi-language support (English, Korean, Japanese)
- 🎨 Cultural design themes (Korean traditional colors, Japanese minimalist style)
- 👥 Social staking circles for community engagement
- 📱 LINE LIFF SDK integration for seamless LINE app experience
- 💰 KAIA blockchain staking functionality
- 🏆 Member rankings and rewards system

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with cultural theme system
- **Internationalization**: i18next with automatic language detection
- **LINE Integration**: LINE LIFF SDK 2.27+
- **State Management**: React Context (ready for Redux/Zustand)

## Project Structure

```
kaia-staking-circles/
├── src/
│   ├── components/
│   │   ├── Circle/         # Circle creation, management components
│   │   ├── Member/         # Member profile, management
│   │   ├── Staking/        # Staking interface components
│   │   ├── Layout/         # Header, footer, navigation
│   │   └── UI/             # Reusable UI components
│   ├── hooks/
│   │   ├── useLiff.ts      # LINE LIFF SDK integration
│   │   └── useLanguageDetection.ts # Auto language detection
│   ├── utils/
│   │   ├── i18n.ts         # Internationalization setup
│   │   └── culturalFormatter.ts # Cultural formatting utilities
│   ├── styles/
│   │   ├── index.css       # Global styles with Tailwind
│   │   └── culturalTheme.ts # Korean/Japanese theme system
│   ├── locales/
│   │   ├── en/             # English translations
│   │   ├── ko/             # Korean translations
│   │   └── ja/             # Japanese translations
│   └── types/              # TypeScript type definitions
```

## Getting Started

### Prerequisites

1. Node.js 18+ and npm
2. LINE Developer account
3. LIFF app created in LINE Developer Console

### Installation

1. Clone the repository:
```bash
cd kaia-staking-circles
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Add your LIFF ID to `.env`:
```
VITE_LIFF_ID=your-actual-liff-id
```

### Development

Run the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build

Build for production:
```bash
npm run build
```

### LINE LIFF Setup

1. Go to [LINE Developer Console](https://developers.line.biz/)
2. Create a new LIFF app
3. Set the endpoint URL to your deployed app URL
4. Copy the LIFF ID and add it to your `.env` file
5. Configure scopes: profile, openid

## Cultural Design System

### Korean Theme
- **Primary Colors**: Taegukgi Blue (#003478), Taegukgi Red (#C60C30)
- **Typography**: Noto Sans KR
- **Design Elements**: Rounded corners, gradient overlays

### Japanese Theme
- **Primary Colors**: Hinomaru Red (#BC002D), Sakura Pink (#FFB7C5)
- **Typography**: Noto Sans JP
- **Design Elements**: Minimalist, subtle shadows

## Features Implementation

### Multi-language Support
- Automatic language detection from LINE app
- Browser language fallback
- User preference persistence
- Cultural formatting for dates, numbers, currency

### Staking Circles
- Create and join social staking groups
- Set minimum stake requirements
- Member limits and governance rules
- Cultural theme selection per circle

### LINE Integration
- Single Sign-On with LINE
- Share circles via LINE messaging
- LINE profile integration
- LIFF window management

## Environment Variables

```env
VITE_LIFF_ID=           # Your LINE LIFF app ID
VITE_API_URL=           # Backend API endpoint
VITE_KAIA_RPC_URL=      # KAIA blockchain RPC URL
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Deployment

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting service
3. Update LIFF endpoint URL in LINE Developer Console
4. Test LIFF app within LINE

## License

MIT