-- Sample data for testing ChinguStake application
-- Run this in your Supabase SQL editor after creating the tables

-- Insert sample users
INSERT INTO chingu_stake_users (line_user_id, display_name, picture_url, locale, status) VALUES
('test_user_1', 'Test User 1', null, 'en', 'active'),
('test_user_2', 'Alice Kim', null, 'ko', 'active'),
('test_user_3', 'Bob Tanaka', null, 'ja', 'active'),
('test_user_4', 'Charlie Park', null, 'en', 'active')
ON CONFLICT (line_user_id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  locale = EXCLUDED.locale,
  status = EXCLUDED.status;

-- Insert sample circles
INSERT INTO chingu_stake_circles (name, description, creator_id, min_stake_amount, max_members, cultural_theme, rules, is_public, status) VALUES
('Seoul Staking Circle', 'A community for Seoul-based KAIA holders', (SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), 100, 20, 'korean', '["Minimum 100 KAIA stake", "Monthly community meetups", "Long-term staking bonuses"]'::jsonb, true, 'active'),
('Tokyo Tech Stakers', 'Tokyo technology professionals staking KAIA', (SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), 200, 15, 'japanese', '["Minimum 200 KAIA stake", "Weekly online meetings", "NFT reward system"]'::jsonb, true, 'active'),
('Global KAIA Community', 'International KAIA staking community', (SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_1'), 50, 50, 'korean', '["Minimum 50 KAIA stake", "Open to all regions", "Beginner friendly"]'::jsonb, true, 'active')
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  min_stake_amount = EXCLUDED.min_stake_amount;

-- Add circle memberships
INSERT INTO chingu_stake_circle_members (user_id, circle_id, role, status) VALUES
-- Seoul circle members
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), (SELECT id FROM chingu_stake_circles WHERE name = 'Seoul Staking Circle'), 'owner', 'active'),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_1'), (SELECT id FROM chingu_stake_circles WHERE name = 'Seoul Staking Circle'), 'member', 'active'),
-- Tokyo circle members
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), (SELECT id FROM chingu_stake_circles WHERE name = 'Tokyo Tech Stakers'), 'owner', 'active'),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_4'), (SELECT id FROM chingu_stake_circles WHERE name = 'Tokyo Tech Stakers'), 'member', 'active'),
-- Global circle members
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_1'), (SELECT id FROM chingu_stake_circles WHERE name = 'Global KAIA Community'), 'owner', 'active'),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), (SELECT id FROM chingu_stake_circles WHERE name = 'Global KAIA Community'), 'member', 'active'),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), (SELECT id FROM chingu_stake_circles WHERE name = 'Global KAIA Community'), 'member', 'active')
ON CONFLICT (user_id, circle_id) DO UPDATE SET
  status = EXCLUDED.status;

-- Add sample staking positions
INSERT INTO chingu_stake_positions (user_id, circle_id, amount, lock_period, status, rewards_earned) VALUES
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_1'), (SELECT id FROM chingu_stake_circles WHERE name = 'Seoul Staking Circle'), 500, 30, 'locked', 25),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), (SELECT id FROM chingu_stake_circles WHERE name = 'Seoul Staking Circle'), 1000, 0, 'active', 45),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), (SELECT id FROM chingu_stake_circles WHERE name = 'Tokyo Tech Stakers'), 750, 60, 'locked', 60),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_4'), (SELECT id FROM chingu_stake_circles WHERE name = 'Tokyo Tech Stakers'), 300, 0, 'active', 15);

-- Add sample social activities
INSERT INTO chingu_stake_social_activities (type, user_id, circle_id, message, amount, is_public) VALUES
('stake', (SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_1'), (SELECT id FROM chingu_stake_circles WHERE name = 'Seoul Staking Circle'), 'staked 500 KAIA', 500, true),
('join', (SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_4'), (SELECT id FROM chingu_stake_circles WHERE name = 'Tokyo Tech Stakers'), 'joined Tokyo Tech Stakers', null, true),
('stake', (SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), (SELECT id FROM chingu_stake_circles WHERE name = 'Seoul Staking Circle'), 'staked 1000 KAIA', 1000, true),
('milestone', (SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), (SELECT id FROM chingu_stake_circles WHERE name = 'Tokyo Tech Stakers'), 'reached 1000 KAIA milestone', 1000, true);

-- Add user streaks
INSERT INTO chingu_stake_user_streaks (user_id, current_streak, longest_streak, last_checkin_date, total_checkins) VALUES
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_1'), 5, 12, CURRENT_DATE, 25),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), 3, 7, CURRENT_DATE, 15),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), 8, 8, CURRENT_DATE, 30),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_4'), 1, 3, CURRENT_DATE, 8)
ON CONFLICT (user_id) DO UPDATE SET
  current_streak = EXCLUDED.current_streak,
  last_checkin_date = EXCLUDED.last_checkin_date,
  total_checkins = EXCLUDED.total_checkins;

-- Add some achievement progress
INSERT INTO chingu_stake_user_achievements (user_id, achievement_id, progress, completed, unlocked_at) VALUES
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_1'), (SELECT id FROM chingu_stake_achievements WHERE title = 'First Stake'), 1, true, NOW()),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), (SELECT id FROM chingu_stake_achievements WHERE title = 'First Stake'), 1, true, NOW()),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_2'), (SELECT id FROM chingu_stake_achievements WHERE title = 'Social Butterfly'), 2, false, null),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), (SELECT id FROM chingu_stake_achievements WHERE title = 'First Stake'), 1, true, NOW()),
((SELECT id FROM chingu_stake_users WHERE line_user_id = 'test_user_3'), (SELECT id FROM chingu_stake_achievements WHERE title = 'Streak Master'), 7, true, NOW())
ON CONFLICT (user_id, achievement_id) DO UPDATE SET
  progress = EXCLUDED.progress,
  completed = EXCLUDED.completed;

-- Update circle totals (will be done automatically by triggers, but let's make sure)
UPDATE chingu_stake_circles SET total_staked = (
  SELECT COALESCE(SUM(p.amount), 0)
  FROM chingu_stake_positions p
  WHERE p.circle_id = chingu_stake_circles.id AND p.status IN ('active', 'locked')
);

-- Update member totals
UPDATE chingu_stake_circle_members SET total_staked = (
  SELECT COALESCE(SUM(p.amount), 0)
  FROM chingu_stake_positions p
  WHERE p.user_id = chingu_stake_circle_members.user_id 
    AND p.circle_id = chingu_stake_circle_members.circle_id 
    AND p.status IN ('active', 'locked')
);