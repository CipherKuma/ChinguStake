# ChinguStake - Hackathon Answers

## Q1: What problem does your project address, and how does it solve it? What are the key technical components?

### Problem
DeFi staking is isolated and intimidating. Users stick to traditional savings because crypto feels risky without social validation. Korean culture values group financial activities (like "kye"), but DeFi ignores this social aspect.

### Solution
ChinguStake creates "Staking Circles" where 3-10 LINE friends stake USDT together on Kaia. Friends provide trust, help each other learn DeFi, and create accountability through gamification and achievements.

### Key Technical Components
- **Smart Contracts**: StakingCircle (multi-sig group wallets), RewardDistributor (yield sharing), SocialScore (LINE-based reputation)
- **LINE Integration**: LIFF SDK for in-app wallets, OAuth login, Contact API for invites, real-time notifications
- **Backend**: Supabase for data, Wagmi/Viem for blockchain interaction, multi-language support
- **Security**: Multi-signature approvals, time-locks, on-chain audit trail, insurance pool

---

## Q2: How does your project differ from existing projects?

**ChinguStake is the first and only Social Staking application on LINE App built using dApp Portal on Kaia Mainnet.**

### What Sets Us Apart
- **Platform**: Native to LINE's 250M users - no app download needed
- **Social-First**: Group staking with real friends vs anonymous solo staking
- **Cultural Fit**: Digitizes Korea's "kye" tradition with LINE stickers and Korean-first UI
- **Technical Innovation**: First to bridge LINE's social graph with Kaia's DeFi infrastructure

Unlike traditional DeFi (Lido, Aave), we're not just another yield platform - we're creating social finance that makes staking feel as natural as chatting with friends on LINE.