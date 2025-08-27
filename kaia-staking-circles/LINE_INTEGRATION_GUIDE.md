# 🚀 LINE Integration & Data Usage Guide

## 📱 LINE APIs & SDKs Used

### Core Dependencies:
- `@line/liff` - Official LINE Front-end Framework SDK
- LINE Login API (OAuth 2.0)
- LINE Messaging API (for sharing)
- LINE Rich Menu API (configuration)

## 📊 Data Sources & Usage

### 1. **User Profile Data** (`liff.getProfile()`)

**Data Retrieved:**
```typescript
{
  userId: string;          // Unique LINE user ID (U123456789...)
  displayName: string;     // User's display name in LINE
  pictureUrl?: string;     // Profile picture URL
  statusMessage?: string;  // User's status message
}
```

**Where Used:**
- **File**: `src/services/userService.ts:14-21`
- **Purpose**: Create/update user profiles in Supabase
- **Mapping**:
  - `userId` → `line_user_id` (primary identifier)
  - `displayName` → `display_name`
  - `pictureUrl` → `picture_url`

### 2. **Authentication Data**

**Data Retrieved:**
```typescript
{
  accessToken: string;     // OAuth access token
  idToken: object;        // JWT with email, verified claims
  isLoggedIn: boolean;    // Login status
}
```

**Where Used:**
- **File**: `src/services/liffService.ts:72-74`
- **Purpose**: Authentication state management
- **File**: `src/hooks/useMiniApp.ts:50-66`
- **Purpose**: Auto-login and session management

### 3. **Context & Environment Data**

**Data Retrieved:**
```typescript
{
  type: 'utou' | 'room' | 'group' | 'square_chat' | 'external';
  viewType: 'compact' | 'tall' | 'full' | 'cover';
  userId?: string;         // Current user ID
  utouId?: string;         // 1-on-1 chat context (for referrals!)
  roomId?: string;         // Multi-user room ID
  groupId?: string;        // LINE group ID
  squareChatId?: string;   // Square community ID
}
```

**Where Used:**
- **File**: `src/services/liffService.ts:166-169`
- **Purpose**: Referral tracking using `utouId`
```typescript
getReferrer(): string | null {
  const context = this.getContext();
  return context?.utouId || null; // Track who referred this user
}
```

### 4. **Device & Locale Data**

**Data Retrieved:**
```typescript
{
  language: 'en' | 'ko' | 'ja' | string;    // User's LINE language
  os: 'ios' | 'android' | 'web';          // Operating system
  lineVersion: string;                     // LINE app version
  isInClient: boolean;                     // Running in LINE app vs browser
}
```

**Where Used:**
- **File**: `src/hooks/useLanguageDetection.ts`
- **Purpose**: Automatic localization
- **File**: `src/contexts/AppContext.tsx:94-99`
- **Purpose**: Store user preferences

## 🎯 LINE API Features Implementation

### 1. **Social Sharing** (`liff.shareTargetPicker()`)

**Implementation**: `src/services/liffService.ts:98-110`
```typescript
await liff.shareTargetPicker(messages, options);
```

**Used For:**
- Circle invitations with rich Flex Messages
- Achievement sharing
- Staking updates
- Referral invites

**Message Types:**
- Text messages (simple)
- Flex messages (rich cards)
- Template messages (structured)

### 2. **Direct Messaging** (`liff.sendMessages()`)

**Implementation**: `src/services/liffService.ts:112-123`
```typescript
await liff.sendMessages([message]);
```

**Used For:**
- Sending updates to current chat context
- Automated notifications

### 3. **QR Code Scanning** (`liff.scanCodeV2()`)

**Implementation**: `src/services/liffService.ts:126-138`
```typescript
const result = await liff.scanCodeV2();
return result?.value || null;
```

**Used For:**
- Scanning circle invite QR codes
- Quick joining mechanism

### 4. **Permissions** (`liff.permission`)

**Implementation**: `src/services/liffService.ts:141-159`
```typescript
const result = await liff.permission.query('profile');
const granted = result.state === 'granted';
```

**Permissions Used:**
- `profile` - Access to display name, picture
- `openid` - Basic identity verification  
- `email` - Email address (optional)

## 🔄 Data Flow & Usage Patterns

### User Registration Flow:
1. **LINE Login** → Get profile from `liff.getProfile()`
2. **Supabase Sync** → `UserService.createOrUpdateUser()`
3. **Session Management** → Store in `AppContext`

### Invitation Flow:
1. **Generate Link** → `liffService.createUniversalLink()`
2. **Create Rich Message** → `liffService.createReferralInviteMessage()`
3. **Share via LINE** → `liff.shareTargetPicker()`
4. **Track Referrals** → Use `utouId` for attribution

### Achievement Sharing:
1. **Achievement Unlocked** → Trigger from `GamificationService`
2. **Create Flex Message** → `liffService.createAchievementMessage()`
3. **Share to Timeline** → `liff.shareTargetPicker()`

## 🎨 Rich Message Templates

### 1. **Circle Invitation**
```typescript
createReferralInviteMessage(inviterName, bonus, circleId)
```
- Hero section with invitation
- Bonus rewards display
- Benefits highlights
- Join button with deep link

### 2. **Staking Update**
```typescript
createStakingUpdateMessage(circleName, amount, apy)
```
- Circle information
- Staked amount display
- Current APY
- View details button

### 3. **Achievement**
```typescript
createAchievementMessage(achievement, reward, nftImage)
```
- Trophy icon with title
- Achievement description
- KAIA reward amount
- Share achievement button

## 🔧 Configuration Files

### Environment Variables (`.env`):
```env
VITE_LINE_CHANNEL_ID=2008000120
VITE_LIFF_ID_DEVELOP=2008000120-PpjgOBoe
VITE_LIFF_ID_REVIEW=2008000121-OjM73VeL
VITE_LIFF_ID_PUBLISHED=2008000122-84OBZew0
```

### LINE Configuration (`src/config/lineConfig.ts`):
- Environment-specific LIFF IDs
- Channel configuration
- Rich menu setup

### Rich Menu (`src/config/richMenu.json`):
- Navigation menu in LINE
- Quick action buttons
- Deep links to app features

## 🚨 Current Issues & Fixes Applied

### ❌ **Previous Issues:**
1. InviteModal used mock data instead of real LINE APIs
2. ShareTargetPicker not properly integrated
3. No referral tracking implementation
4. Missing error handling for LINE API failures

### ✅ **Fixed:**
1. **Real LINE Integration**: `InviteModalWithLiff.tsx` now uses actual LINE APIs
2. **Proper Error Handling**: Fallbacks for web share and clipboard
3. **Rich Message Support**: Flex messages with proper formatting
4. **Referral Tracking**: Using `utouId` for attribution
5. **Multi-platform Support**: Works in LINE app and external browsers

## 🎯 Key Features Now Working

### ✅ **Invite System:**
- LINE shareTargetPicker for choosing contacts
- Rich Flex messages with circle details
- QR code generation and download
- Referral link tracking

### ✅ **Social Features:**
- Achievement sharing to LINE timeline
- Staking update notifications
- Circle join announcements

### ✅ **User Experience:**
- Auto-language detection from LINE
- Profile sync with LINE data
- Seamless authentication flow

## 🔮 Potential Enhancements

### LINE Contacts API (Future):
- Import LINE friends list
- Send direct invites to specific contacts
- Show mutual friends in circles

### LINE Pay Integration:
- Enable KAIA purchases through LINE Pay
- Streamlined payment for staking

### Rich Menu Integration:
- Quick access to circles
- Daily rewards check-in
- Achievement notifications

---

**All LINE integration is now properly connected and functional! 🚀**