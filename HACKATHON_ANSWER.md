# ChinguStake - Problem, Solution & Technical Components

## What problem does your project address?

DeFi staking on Kaia has a critical adoption barrier: **it's an isolated, intimidating experience that ignores how people naturally manage money together**. Despite Kaia's robust stablecoin ecosystem with USDT, mainstream users (especially in Korea where group savings like "kye" are cultural staples) avoid DeFi because:

1. **Trust Deficit**: No social validation from friends makes crypto feel risky
2. **Complexity Barrier**: Individual users must navigate protocols alone without peer support  
3. **Lack of Accountability**: No social pressure or encouragement to maintain savings discipline
4. **Missing Social Rewards**: Current DeFi ignores the psychological benefits of shared financial achievements

Result: Billions in USDT sit idle in wallets instead of earning yield on Kaia.

## How does it solve it?

ChinguStake transforms DeFi staking into a **social experience** by leveraging LINE's 250M user social graph to create "Staking Circles" - groups of 3-10 friends who stake USDT together on Kaia. Our solution:

1. **Trust Through Friends**: Stake alongside people you know, reducing perceived risk through social proof
2. **Collective Learning**: Friends help each other understand DeFi, lowering the knowledge barrier
3. **Social Accountability**: Circle members motivate consistent staking behavior through peer dynamics
4. **Gamified Rewards**: Leaderboards, achievements, and group challenges make staking engaging and fun
5. **LINE Integration**: Seamless onboarding using existing LINE accounts - no new apps or wallets needed

**Impact**: We make Kaia's USDT staking feel as natural and safe as joining a friend's savings group.

## Key Technical Components

### 1. Smart Contracts (Kaia Blockchain)
- **StakingCircleFactory.sol**: Deploys new staking circles with customizable parameters
- **StakingCircle.sol**: Manages deposits, withdrawals, and reward distribution with multi-sig consensus
- **RewardDistributor.sol**: Calculates and distributes staking yields based on contribution ratios
- **SocialScore.sol**: On-chain reputation system using LINE social graph data
- **Insurance.sol**: Emergency fund pool protecting circles from smart contract risks

### 2. LINE Mini App Architecture
- **LIFF SDK Integration**: Enables wallet connections within LINE browser
- **LINE Login OAuth**: Zero-friction authentication using existing LINE accounts
- **Contact API**: Friend invitation system pulling directly from LINE contacts
- **Messaging API**: Real-time notifications for staking events and achievements
- **Rich Menu Integration**: Native LINE UI components for seamless UX

### 3. Backend Infrastructure
- **Supabase Database**: Stores user profiles, circle metadata, and achievement tracking
- **Real-time Subscriptions**: Live updates for circle activities and leaderboards
- **Wagmi/Viem Integration**: Type-safe smart contract interactions
- **i18n Support**: Multi-language (Korean, Japanese, English) for regional expansion

### 4. Staking Protocol Integration
- **Kaia Native Staking**: Direct integration with Kaia's staking contracts
- **Yield Aggregation**: Automatic routing to highest APY protocols on Kaia
- **Auto-compounding**: Smart contracts reinvest rewards without gas costs to users
- **Emergency Exits**: Consensus-based withdrawal mechanism for circle protection

### 5. Security & Trust Layer
- **Multi-signature Wallets**: Circle decisions require majority approval
- **Time-locks**: Withdrawal delays preventing rug pulls
- **Audit Trail**: All transactions logged on-chain with LINE user attestation
- **Insurance Pool**: 0.5% fee funds emergency compensation mechanism

**Technical Innovation**: We're the first to combine LINE's social graph with Kaia's DeFi infrastructure, creating a trust layer that makes stablecoin staking accessible to millions of non-crypto natives.