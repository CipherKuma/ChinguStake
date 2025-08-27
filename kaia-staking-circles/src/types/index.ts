export interface User {
  id: string;
  lineUserId: string;
  displayName: string;
  pictureUrl?: string;
  locale: 'en' | 'ko' | 'ja';
  walletAddress?: string;
  joinedAt: Date;
}

export interface Circle {
  id: string;
  name: string;
  description: string;
  creatorId: string;
  memberIds: string[];
  minStakeAmount: number;
  maxMembers: number;
  totalStaked: number;
  culturalTheme: 'korean' | 'japanese';
  rules: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface StakingPosition {
  id: string;
  userId: string;
  circleId: string;
  amount: number;
  stakedAt: Date;
  lockPeriod: number;
  rewards: number;
  claimed: boolean;
}

export interface Member {
  userId: string;
  circleId: string;
  role: 'owner' | 'admin' | 'member';
  totalStaked: number;
  contributions: number;
  joinedAt: Date;
  rank?: number;
}

export interface Transaction {
  id: string;
  type: 'stake' | 'unstake' | 'reward' | 'penalty';
  userId: string;
  circleId: string;
  amount: number;
  timestamp: Date;
  txHash?: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface LiffConfig {
  liffId: string;
  redirectUri?: string;
}

export interface AppContextType {
  user: User | null;
  circles: Circle[];
  stakingPositions: StakingPosition[];
  currentLocale: 'en' | 'ko' | 'ja';
  culturalTheme: 'korean' | 'japanese';
  isLiffInitialized: boolean;
}