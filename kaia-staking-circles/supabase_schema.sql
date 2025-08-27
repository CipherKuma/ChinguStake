-- ChinguStake Supabase Database Schema
-- All tables are prefixed with 'chingu_stake_'

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table - Core user information from LINE/LIFF
CREATE TABLE chingu_stake_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    line_user_id VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    picture_url TEXT,
    locale VARCHAR(10) CHECK (locale IN ('en', 'ko', 'ja')) DEFAULT 'en',
    wallet_address VARCHAR(42) UNIQUE,
    email VARCHAR(255),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Circles table - Staking groups/communities
CREATE TABLE chingu_stake_circles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    creator_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    min_stake_amount DECIMAL(20,6) DEFAULT 0,
    max_members INTEGER DEFAULT 100,
    total_staked DECIMAL(20,6) DEFAULT 0,
    cultural_theme VARCHAR(20) CHECK (cultural_theme IN ('korean', 'japanese')) DEFAULT 'korean',
    rules JSONB DEFAULT '[]'::jsonb,
    is_public BOOLEAN DEFAULT true,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'paused')),
    invite_code VARCHAR(20) UNIQUE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Circle Members table - Relationship between users and circles
CREATE TABLE chingu_stake_circle_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    circle_id UUID NOT NULL REFERENCES chingu_stake_circles(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    total_staked DECIMAL(20,6) DEFAULT 0,
    contributions INTEGER DEFAULT 0,
    rank INTEGER,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'banned')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, circle_id)
);

-- Staking Positions table - Individual staking positions
CREATE TABLE chingu_stake_positions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    circle_id UUID NOT NULL REFERENCES chingu_stake_circles(id) ON DELETE CASCADE,
    amount DECIMAL(20,6) NOT NULL CHECK (amount > 0),
    lock_period INTEGER NOT NULL DEFAULT 0, -- in days
    unlock_date TIMESTAMP WITH TIME ZONE,
    rewards_earned DECIMAL(20,6) DEFAULT 0,
    rewards_claimed DECIMAL(20,6) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'locked', 'unlocked', 'withdrawn')),
    staked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table - All financial transactions
CREATE TABLE chingu_stake_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('stake', 'unstake', 'reward', 'penalty', 'claim')),
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    circle_id UUID REFERENCES chingu_stake_circles(id) ON DELETE CASCADE,
    position_id UUID REFERENCES chingu_stake_positions(id) ON DELETE CASCADE,
    amount DECIMAL(20,6) NOT NULL,
    fee_amount DECIMAL(20,6) DEFAULT 0,
    tx_hash VARCHAR(66) UNIQUE,
    block_number BIGINT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
    error_message TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Achievements table - Gamification achievements
CREATE TABLE chingu_stake_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    category VARCHAR(50) CHECK (category IN ('staking', 'social', 'milestone', 'special')),
    max_progress INTEGER NOT NULL DEFAULT 1,
    reward_amount DECIMAL(20,6) DEFAULT 0,
    nft_reward VARCHAR(255),
    rarity VARCHAR(20) CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')) DEFAULT 'common',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Achievements table - Tracks user achievement progress
CREATE TABLE chingu_stake_user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES chingu_stake_achievements(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT false,
    reward_claimed BOOLEAN DEFAULT false,
    unlocked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, achievement_id)
);

-- Daily Rewards table - Daily login/staking rewards
CREATE TABLE chingu_stake_daily_rewards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    reward_amount DECIMAL(20,6) NOT NULL,
    bonus_reward DECIMAL(20,6) DEFAULT 0,
    nft_reward VARCHAR(255),
    claimed BOOLEAN DEFAULT false,
    claimed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, day_number)
);

-- User Streaks table - Tracks consecutive days
CREATE TABLE chingu_stake_user_streaks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_checkin_date DATE,
    total_checkins INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Leaderboard table - Caches leaderboard positions
CREATE TABLE chingu_stake_leaderboard (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    leaderboard_type VARCHAR(20) CHECK (leaderboard_type IN ('amount', 'hours', 'achievements', 'referrals')),
    value DECIMAL(20,6) NOT NULL,
    rank INTEGER,
    previous_rank INTEGER,
    change VARCHAR(10) CHECK (change IN ('up', 'down', 'same')),
    period VARCHAR(20) CHECK (period IN ('daily', 'weekly', 'monthly', 'all_time')) DEFAULT 'all_time',
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, leaderboard_type, period)
);

-- Social Activities table - Social proof notifications
CREATE TABLE chingu_stake_social_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(30) CHECK (type IN ('stake', 'join', 'achievement', 'referral', 'milestone', 'unstake')),
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    circle_id UUID REFERENCES chingu_stake_circles(id) ON DELETE CASCADE,
    achievement_id UUID REFERENCES chingu_stake_achievements(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    amount DECIMAL(20,6),
    metadata JSONB DEFAULT '{}'::jsonb,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Referrals table - Track user referrals
CREATE TABLE chingu_stake_referrals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    referrer_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    referred_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    referral_code VARCHAR(50),
    reward_amount DECIMAL(20,6) DEFAULT 0,
    reward_claimed BOOLEAN DEFAULT false,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'expired')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(referred_id)
);

-- Group Staking Pools table - Collective staking pools
CREATE TABLE chingu_stake_group_pools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    circle_id UUID NOT NULL REFERENCES chingu_stake_circles(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_amount DECIMAL(20,6) NOT NULL,
    current_amount DECIMAL(20,6) DEFAULT 0,
    min_contribution DECIMAL(20,6) DEFAULT 0,
    max_contribution DECIMAL(20,6),
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    lock_period INTEGER DEFAULT 0, -- in days
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled', 'pending')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Group Pool Contributions table
CREATE TABLE chingu_stake_pool_contributions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pool_id UUID NOT NULL REFERENCES chingu_stake_group_pools(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    amount DECIMAL(20,6) NOT NULL CHECK (amount > 0),
    contributed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(pool_id, user_id)
);

-- Settings table - User preferences
CREATE TABLE chingu_stake_user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES chingu_stake_users(id) ON DELETE CASCADE,
    theme VARCHAR(20) CHECK (theme IN ('light', 'dark', 'auto')) DEFAULT 'auto',
    language VARCHAR(10) CHECK (language IN ('en', 'ko', 'ja')) DEFAULT 'en',
    notifications_enabled BOOLEAN DEFAULT true,
    social_proof_enabled BOOLEAN DEFAULT true,
    public_profile BOOLEAN DEFAULT true,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX chingu_stake_idx_users_line_user_id ON chingu_stake_users(line_user_id);
CREATE INDEX chingu_stake_idx_users_wallet_address ON chingu_stake_users(wallet_address);
CREATE INDEX chingu_stake_idx_circles_creator ON chingu_stake_circles(creator_id);
CREATE INDEX chingu_stake_idx_circles_status ON chingu_stake_circles(status);
CREATE INDEX chingu_stake_idx_members_user ON chingu_stake_circle_members(user_id);
CREATE INDEX chingu_stake_idx_members_circle ON chingu_stake_circle_members(circle_id);
CREATE INDEX chingu_stake_idx_positions_user ON chingu_stake_positions(user_id);
CREATE INDEX chingu_stake_idx_positions_circle ON chingu_stake_positions(circle_id);
CREATE INDEX chingu_stake_idx_positions_status ON chingu_stake_positions(status);
CREATE INDEX chingu_stake_idx_transactions_user ON chingu_stake_transactions(user_id);
CREATE INDEX chingu_stake_idx_transactions_circle ON chingu_stake_transactions(circle_id);
CREATE INDEX chingu_stake_idx_transactions_status ON chingu_stake_transactions(status);
CREATE INDEX chingu_stake_idx_transactions_type ON chingu_stake_transactions(type);
CREATE INDEX chingu_stake_idx_user_achievements_user ON chingu_stake_user_achievements(user_id);
CREATE INDEX chingu_stake_idx_user_achievements_completed ON chingu_stake_user_achievements(completed);
CREATE INDEX chingu_stake_idx_daily_rewards_user ON chingu_stake_daily_rewards(user_id);
CREATE INDEX chingu_stake_idx_leaderboard_user_type ON chingu_stake_leaderboard(user_id, leaderboard_type);
CREATE INDEX chingu_stake_idx_leaderboard_rank ON chingu_stake_leaderboard(rank);
CREATE INDEX chingu_stake_idx_social_activities_user ON chingu_stake_social_activities(user_id);
CREATE INDEX chingu_stake_idx_social_activities_created ON chingu_stake_social_activities(created_at DESC);
CREATE INDEX chingu_stake_idx_referrals_referrer ON chingu_stake_referrals(referrer_id);

-- Create views for common queries

-- View: User staking summary
CREATE VIEW chingu_stake_user_summary AS
SELECT 
    u.id,
    u.line_user_id,
    u.display_name,
    u.picture_url,
    COALESCE(SUM(p.amount), 0) as total_staked,
    COALESCE(SUM(p.rewards_earned), 0) as total_rewards_earned,
    COALESCE(SUM(p.rewards_claimed), 0) as total_rewards_claimed,
    COUNT(DISTINCT p.circle_id) as circles_joined,
    COUNT(DISTINCT p.id) as active_positions,
    MAX(p.staked_at) as last_stake_date
FROM chingu_stake_users u
LEFT JOIN chingu_stake_positions p ON u.id = p.user_id AND p.status = 'active'
GROUP BY u.id, u.line_user_id, u.display_name, u.picture_url;

-- View: Circle statistics
CREATE VIEW chingu_stake_circle_stats AS
SELECT 
    c.id,
    c.name,
    c.description,
    c.creator_id,
    c.total_staked,
    COUNT(DISTINCT cm.user_id) as member_count,
    COUNT(DISTINCT p.id) as position_count,
    AVG(p.amount) as avg_stake_amount,
    MAX(p.amount) as max_stake_amount,
    MIN(p.amount) as min_stake_amount
FROM chingu_stake_circles c
LEFT JOIN chingu_stake_circle_members cm ON c.id = cm.circle_id AND cm.status = 'active'
LEFT JOIN chingu_stake_positions p ON c.id = p.circle_id AND p.status = 'active'
GROUP BY c.id, c.name, c.description, c.creator_id, c.total_staked;

-- View: Leaderboard by staked amount
CREATE VIEW chingu_stake_leaderboard_amount AS
SELECT 
    u.id as user_id,
    u.display_name,
    u.picture_url,
    SUM(p.amount) as total_amount,
    RANK() OVER (ORDER BY SUM(p.amount) DESC) as rank
FROM chingu_stake_users u
JOIN chingu_stake_positions p ON u.id = p.user_id
WHERE p.status = 'active'
GROUP BY u.id, u.display_name, u.picture_url
ORDER BY total_amount DESC;

-- View: Leaderboard by KAIA-hours
CREATE VIEW chingu_stake_leaderboard_hours AS
SELECT 
    u.id as user_id,
    u.display_name,
    u.picture_url,
    SUM(p.amount * EXTRACT(HOUR FROM (NOW() - p.staked_at))) as kaia_hours,
    RANK() OVER (ORDER BY SUM(p.amount * EXTRACT(HOUR FROM (NOW() - p.staked_at))) DESC) as rank
FROM chingu_stake_users u
JOIN chingu_stake_positions p ON u.id = p.user_id
WHERE p.status = 'active'
GROUP BY u.id, u.display_name, u.picture_url
ORDER BY kaia_hours DESC;

-- View: Recent social activities
CREATE VIEW chingu_stake_recent_activities AS
SELECT 
    sa.id,
    sa.type,
    u.display_name as user_name,
    u.picture_url as user_avatar,
    c.name as circle_name,
    a.title as achievement_title,
    sa.message,
    sa.amount,
    sa.created_at
FROM chingu_stake_social_activities sa
JOIN chingu_stake_users u ON sa.user_id = u.id
LEFT JOIN chingu_stake_circles c ON sa.circle_id = c.id
LEFT JOIN chingu_stake_achievements a ON sa.achievement_id = a.id
WHERE sa.is_public = true
ORDER BY sa.created_at DESC
LIMIT 100;

-- Functions and triggers

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update trigger to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON chingu_stake_users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_circles_updated_at BEFORE UPDATE ON chingu_stake_circles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON chingu_stake_circle_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_positions_updated_at BEFORE UPDATE ON chingu_stake_positions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON chingu_stake_transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_achievements_updated_at BEFORE UPDATE ON chingu_stake_achievements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_achievements_updated_at BEFORE UPDATE ON chingu_stake_user_achievements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_streaks_updated_at BEFORE UPDATE ON chingu_stake_user_streaks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_leaderboard_updated_at BEFORE UPDATE ON chingu_stake_leaderboard FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pools_updated_at BEFORE UPDATE ON chingu_stake_group_pools FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON chingu_stake_user_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update circle total_staked when positions change
CREATE OR REPLACE FUNCTION update_circle_total_staked()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        UPDATE chingu_stake_circles 
        SET total_staked = (
            SELECT COALESCE(SUM(amount), 0) 
            FROM chingu_stake_positions 
            WHERE circle_id = NEW.circle_id AND status = 'active'
        )
        WHERE id = NEW.circle_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE chingu_stake_circles 
        SET total_staked = (
            SELECT COALESCE(SUM(amount), 0) 
            FROM chingu_stake_positions 
            WHERE circle_id = OLD.circle_id AND status = 'active'
        )
        WHERE id = OLD.circle_id;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_circle_staked_trigger
AFTER INSERT OR UPDATE OR DELETE ON chingu_stake_positions
FOR EACH ROW EXECUTE FUNCTION update_circle_total_staked();

-- Function to update member total_staked
CREATE OR REPLACE FUNCTION update_member_total_staked()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        UPDATE chingu_stake_circle_members 
        SET total_staked = (
            SELECT COALESCE(SUM(amount), 0) 
            FROM chingu_stake_positions 
            WHERE user_id = NEW.user_id 
            AND circle_id = NEW.circle_id 
            AND status = 'active'
        )
        WHERE user_id = NEW.user_id AND circle_id = NEW.circle_id;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_member_staked_trigger
AFTER INSERT OR UPDATE ON chingu_stake_positions
FOR EACH ROW EXECUTE FUNCTION update_member_total_staked();

-- Row Level Security (RLS) policies
ALTER TABLE chingu_stake_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE chingu_stake_circles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chingu_stake_circle_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE chingu_stake_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chingu_stake_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chingu_stake_user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE chingu_stake_daily_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE chingu_stake_user_settings ENABLE ROW LEVEL SECURITY;

-- Insert sample achievements
INSERT INTO chingu_stake_achievements (title, description, icon, category, max_progress, reward_amount, nft_reward, rarity) VALUES
('First Stake', 'Stake KAIA for the first time', '🌱', 'staking', 1, 50, NULL, 'common'),
('Social Butterfly', 'Join 5 different staking circles', '🦋', 'social', 5, 200, NULL, 'rare'),
('Diamond Hands', 'Stake for 30 consecutive days', '💎', 'milestone', 30, 500, 'Diamond Hands NFT', 'epic'),
('Whale Status', 'Stake over 10,000 KAIA', '🐋', 'staking', 10000, 1000, 'Whale NFT', 'legendary'),
('Community Leader', 'Create a circle with 10+ members', '👑', 'social', 10, 300, NULL, 'rare'),
('Referral Master', 'Invite 20 friends to ChinguStake', '🎯', 'social', 20, 750, 'Ambassador NFT', 'epic'),
('Early Bird', 'Join during launch month', '🐦', 'special', 1, 100, 'OG Member NFT', 'rare'),
('Streak Master', 'Maintain 7-day login streak', '🔥', 'milestone', 7, 150, NULL, 'common');

-- Grant permissions (adjust based on your Supabase auth setup)
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;