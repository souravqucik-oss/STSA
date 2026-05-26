-- Add missing foreign key constraints so PostgREST can do joins
-- Safe to run: uses IF NOT EXISTS equivalent (constraint names are unique)

-- task_submissions → users
DO $$ BEGIN
  ALTER TABLE task_submissions ADD CONSTRAINT fk_submissions_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- task_submissions → tasks
DO $$ BEGIN
  ALTER TABLE task_submissions ADD CONSTRAINT fk_submissions_task
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- referrals → users
DO $$ BEGIN
  ALTER TABLE referrals ADD CONSTRAINT fk_referrals_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- referrals → courses
DO $$ BEGIN
  ALTER TABLE referrals ADD CONSTRAINT fk_referrals_course
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- reward_redemptions → users
DO $$ BEGIN
  ALTER TABLE reward_redemptions ADD CONSTRAINT fk_redemptions_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- reward_redemptions → rewards
DO $$ BEGIN
  ALTER TABLE reward_redemptions ADD CONSTRAINT fk_redemptions_reward
    FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- point_transactions → users
DO $$ BEGIN
  ALTER TABLE point_transactions ADD CONSTRAINT fk_points_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- purchases → referrals
DO $$ BEGIN
  ALTER TABLE purchases ADD CONSTRAINT fk_purchases_referral
    FOREIGN KEY (referral_id) REFERENCES referrals(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- purchases → courses
DO $$ BEGIN
  ALTER TABLE purchases ADD CONSTRAINT fk_purchases_course
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- notifications → users
DO $$ BEGIN
  ALTER TABLE notifications ADD CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- referral_clicks → referrals
DO $$ BEGIN
  ALTER TABLE referral_clicks ADD CONSTRAINT fk_clicks_referral
    FOREIGN KEY (referral_id) REFERENCES referrals(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Done! PostgREST will now support joins between these tables.
