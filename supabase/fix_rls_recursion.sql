-- ============================================================
-- FIX: Infinite recursion in RLS policies (SAFE TO RUN MULTIPLE TIMES)
-- ============================================================

-- Step 1: Create SECURITY DEFINER function (bypasses RLS)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Step 2: Drop ALL existing policies on ALL tables (safe with IF EXISTS)
DROP POLICY IF EXISTS "users_all"              ON users;
DROP POLICY IF EXISTS "users_own_row"          ON users;
DROP POLICY IF EXISTS "users_read_others"      ON users;
DROP POLICY IF EXISTS "users_select_all"       ON users;
DROP POLICY IF EXISTS "users_insert_own"       ON users;
DROP POLICY IF EXISTS "users_update_own"       ON users;
DROP POLICY IF EXISTS "users_delete_admin"     ON users;

DROP POLICY IF EXISTS "tasks_select"           ON tasks;
DROP POLICY IF EXISTS "tasks_admin"            ON tasks;
DROP POLICY IF EXISTS "tasks_insert"           ON tasks;
DROP POLICY IF EXISTS "tasks_update"           ON tasks;
DROP POLICY IF EXISTS "tasks_delete"           ON tasks;
DROP POLICY IF EXISTS "tasks_public_read"      ON tasks;
DROP POLICY IF EXISTS "tasks_admin_write"      ON tasks;

DROP POLICY IF EXISTS "submissions_all"        ON task_submissions;
DROP POLICY IF EXISTS "submissions_own"        ON task_submissions;

DROP POLICY IF EXISTS "rewards_select"         ON rewards;
DROP POLICY IF EXISTS "rewards_admin"          ON rewards;
DROP POLICY IF EXISTS "rewards_public"         ON rewards;

DROP POLICY IF EXISTS "redemptions_all"        ON reward_redemptions;

DROP POLICY IF EXISTS "courses_select"         ON courses;
DROP POLICY IF EXISTS "courses_admin"          ON courses;
DROP POLICY IF EXISTS "courses_public"         ON courses;

DROP POLICY IF EXISTS "referrals_all"          ON referrals;

DROP POLICY IF EXISTS "purchases_insert"       ON purchases;
DROP POLICY IF EXISTS "purchases_admin"        ON purchases;

DROP POLICY IF EXISTS "admin_creds_all"        ON admin_credentials;

DROP POLICY IF EXISTS "user_creds_all"         ON user_credentials;
DROP POLICY IF EXISTS "user_creds_own"         ON user_credentials;

DROP POLICY IF EXISTS "registrations_insert"   ON registrations;
DROP POLICY IF EXISTS "registrations_read"     ON registrations;
DROP POLICY IF EXISTS "registrations_select"   ON registrations;
DROP POLICY IF EXISTS "registrations_admin"    ON registrations;

DROP POLICY IF EXISTS "clicks_insert"          ON referral_clicks;
DROP POLICY IF EXISTS "clicks_admin"           ON referral_clicks;

DROP POLICY IF EXISTS "points_insert"          ON point_transactions;
DROP POLICY IF EXISTS "points_read"            ON point_transactions;
DROP POLICY IF EXISTS "points_select"          ON point_transactions;
DROP POLICY IF EXISTS "points_own"             ON point_transactions;

DROP POLICY IF EXISTS "notif_all"              ON notifications;
DROP POLICY IF EXISTS "notif_own"              ON notifications;

DROP POLICY IF EXISTS "student_data_all"       ON student_data;
DROP POLICY IF EXISTS "student_data_own"       ON student_data;

-- Step 3: Recreate all policies using is_admin() — no recursion

-- users
CREATE POLICY "users_select_all"    ON users FOR SELECT USING (true);
CREATE POLICY "users_insert_own"    ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own"    ON users FOR UPDATE USING (auth.uid() = id OR is_admin());
CREATE POLICY "users_delete_admin"  ON users FOR DELETE USING (is_admin());

-- tasks
CREATE POLICY "tasks_select"        ON tasks FOR SELECT USING (status = 'active' OR is_admin());
CREATE POLICY "tasks_insert"        ON tasks FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "tasks_update"        ON tasks FOR UPDATE USING (is_admin());
CREATE POLICY "tasks_delete"        ON tasks FOR DELETE USING (is_admin());

-- task_submissions
CREATE POLICY "submissions_all"     ON task_submissions FOR ALL USING (auth.uid() = user_id OR is_admin());

-- rewards
CREATE POLICY "rewards_select"      ON rewards FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "rewards_admin"       ON rewards FOR ALL USING (is_admin());

-- reward_redemptions
CREATE POLICY "redemptions_all"     ON reward_redemptions FOR ALL USING (auth.uid() = user_id OR is_admin());

-- courses
CREATE POLICY "courses_select"      ON courses FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "courses_admin"       ON courses FOR ALL USING (is_admin());

-- referrals
CREATE POLICY "referrals_all"       ON referrals FOR ALL USING (auth.uid() = user_id OR is_admin());

-- purchases
CREATE POLICY "purchases_insert"    ON purchases FOR INSERT WITH CHECK (true);
CREATE POLICY "purchases_admin"     ON purchases FOR ALL USING (is_admin());

-- admin_credentials
CREATE POLICY "admin_creds_all"     ON admin_credentials FOR ALL USING (is_admin());

-- user_credentials
CREATE POLICY "user_creds_all"      ON user_credentials FOR ALL USING (auth.uid() = user_id OR is_admin());

-- registrations
CREATE POLICY "registrations_insert" ON registrations FOR INSERT WITH CHECK (true);
CREATE POLICY "registrations_read"   ON registrations FOR SELECT USING (is_admin());

-- referral_clicks
CREATE POLICY "clicks_insert"       ON referral_clicks FOR INSERT WITH CHECK (true);
CREATE POLICY "clicks_admin"        ON referral_clicks FOR SELECT USING (is_admin());

-- point_transactions
CREATE POLICY "points_insert"       ON point_transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "points_read"         ON point_transactions FOR SELECT USING (auth.uid() = user_id OR is_admin());

-- notifications
CREATE POLICY "notif_all"           ON notifications FOR ALL USING (auth.uid() = user_id);

-- student_data
CREATE POLICY "student_data_all"    ON student_data FOR ALL USING (auth.uid() = auth_user_id OR is_admin());

-- Done!
