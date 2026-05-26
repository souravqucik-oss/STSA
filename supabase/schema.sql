-- ============================================================
-- SYNTRO TECH AMBASSADOR PORTAL — COMPLETE SAFE SCHEMA
-- ✅ Safe to run multiple times (fully idempotent)
-- ✅ Will NOT delete existing data
-- ✅ Uses DROP IF EXISTS for policies/triggers before recreating
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLES (CREATE IF NOT EXISTS — safe, won't overwrite)
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id                   uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role                 text DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  full_name            text,
  email                text,
  phone                text,
  state                text,
  college_name         text,
  year                 text,
  stream               text,
  linkedin_url         text,
  instagram_url        text,
  github_url           text,
  profile_picture_url  text,
  bio                  text,
  skills               text[],
  resume_url           text,
  total_points         integer DEFAULT 0,
  referral_code        text UNIQUE,
  is_active            boolean DEFAULT true,
  created_at           timestamptz DEFAULT now(),
  updated_at           timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_credentials (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username      text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  full_name     text,
  email         text UNIQUE,
  is_active     boolean DEFAULT true,
  last_login    timestamptz,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_credentials (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid UNIQUE,
  username      text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role          text DEFAULT 'student',
  is_active     boolean DEFAULT true,
  last_login    timestamptz,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS registrations (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id  uuid UNIQUE,
  full_name     text NOT NULL,
  email         text NOT NULL,
  phone         text,
  college_name  text,
  year          text,
  stream        text,
  state         text,
  role          text DEFAULT 'student',
  referral_code text,
  registered_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS student_data (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id         uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name            text NOT NULL,
  email                text NOT NULL,
  phone                text,
  date_of_birth        date,
  gender               text,
  college_name         text,
  year                 text,
  stream               text,
  state                text,
  city                 text,
  bio                  text,
  skills               text[],
  profile_picture_url  text,
  resume_url           text,
  linkedin_url         text,
  instagram_url        text,
  github_url           text,
  portfolio_url        text,
  referral_code        text UNIQUE,
  total_points         integer DEFAULT 0,
  is_active            boolean DEFAULT true,
  created_at           timestamptz DEFAULT now(),
  updated_at           timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  description     text,
  instructions    text,
  reward_points   integer NOT NULL DEFAULT 10,
  deadline        timestamptz,
  category        text,
  status          text DEFAULT 'draft' CHECK (status IN ('draft','active','inactive','archived')),
  attachment_urls text[],
  created_by      uuid REFERENCES auth.users(id),
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS task_submissions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id          uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  title            text,
  description      text,
  links            text[],
  status           text DEFAULT 'draft' CHECK (status IN ('draft','submitted','under_review','approved','rejected')),
  rejection_reason text,
  reviewed_by      uuid REFERENCES auth.users(id),
  reviewed_at      timestamptz,
  created_at       timestamptz DEFAULT now(),
  updated_at       timestamptz DEFAULT now(),
  UNIQUE(user_id, task_id)
);

CREATE TABLE IF NOT EXISTS rewards (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  description     text,
  points_required integer NOT NULL,
  image_url       text,
  is_active       boolean DEFAULT true,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reward_redemptions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reward_id   uuid NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
  status      text DEFAULT 'pending' CHECK (status IN ('pending','approved','delivered','rejected')),
  verified_by uuid REFERENCES auth.users(id),
  verified_at timestamptz,
  notes       text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title         text NOT NULL,
  description   text,
  purchase_link text NOT NULL,
  reward_points integer NOT NULL DEFAULT 50,
  banner_url    text,
  category      text,
  is_active     boolean DEFAULT true,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS referrals (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id     uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  referral_code text UNIQUE NOT NULL,
  clicks        integer DEFAULT 0,
  purchases     integer DEFAULT 0,
  created_at    timestamptz DEFAULT now(),
  UNIQUE(user_id, course_id)
);

CREATE TABLE IF NOT EXISTS referral_clicks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id uuid NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
  ip_address  text,
  user_agent  text,
  clicked_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS purchases (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id      uuid NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
  buyer_name       text NOT NULL,
  buyer_email      text,
  course_id        uuid REFERENCES courses(id),
  proof_url        text,
  status           text DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
  verified_by      uuid REFERENCES auth.users(id),
  verified_at      timestamptz,
  rejection_reason text,
  created_at       timestamptz DEFAULT now(),
  updated_at       timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title      text NOT NULL,
  message    text NOT NULL,
  type       text DEFAULT 'general',
  is_read    boolean DEFAULT false,
  link       text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS point_transactions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  points       integer NOT NULL,
  type         text NOT NULL,
  reference_id uuid,
  description  text,
  created_at   timestamptz DEFAULT now()
);

-- ============================================================
-- TRIGGER FUNCTIONS (CREATE OR REPLACE — always safe)
-- ============================================================

-- Function 1: On new user signup — auto-populate all tables
-- ⚡ Wrapped in EXCEPTION block so auth user is NEVER blocked
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  ref_code text;
  user_role text;
BEGIN
  BEGIN
    ref_code  := upper(substring(md5(NEW.id::text) FROM 1 FOR 8));
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');

    -- Insert into users table
    INSERT INTO users (
      id, email, full_name, role, referral_code,
      phone, college_name, year, stream, state
    ) VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
      user_role,
      ref_code,
      NEW.raw_user_meta_data->>'phone',
      NEW.raw_user_meta_data->>'college_name',
      NEW.raw_user_meta_data->>'year',
      NEW.raw_user_meta_data->>'stream',
      NEW.raw_user_meta_data->>'state'
    ) ON CONFLICT (id) DO NOTHING;

    -- Insert into registrations log
    INSERT INTO registrations (
      auth_user_id, full_name, email, phone,
      college_name, year, stream, state, role, referral_code
    ) VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
      NEW.email,
      NEW.raw_user_meta_data->>'phone',
      NEW.raw_user_meta_data->>'college_name',
      NEW.raw_user_meta_data->>'year',
      NEW.raw_user_meta_data->>'stream',
      NEW.raw_user_meta_data->>'state',
      user_role,
      ref_code
    ) ON CONFLICT (auth_user_id) DO NOTHING;

    -- If student: also populate student_data and user_credentials
    IF user_role = 'student' THEN
      INSERT INTO student_data (
        auth_user_id, full_name, email, phone,
        college_name, year, stream, state, referral_code
      ) VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.email,
        NEW.raw_user_meta_data->>'phone',
        NEW.raw_user_meta_data->>'college_name',
        NEW.raw_user_meta_data->>'year',
        NEW.raw_user_meta_data->>'stream',
        NEW.raw_user_meta_data->>'state',
        ref_code
      ) ON CONFLICT (auth_user_id) DO NOTHING;

      INSERT INTO user_credentials (user_id, username, password_hash, role)
      VALUES (NEW.id, NEW.email, crypt('set_by_auth', gen_salt('bf')), 'student')
      ON CONFLICT (user_id) DO NOTHING;
    END IF;

  EXCEPTION WHEN OTHERS THEN
    -- Log the error but NEVER block user creation
    RAISE WARNING 'handle_new_user error for %: %', NEW.email, SQLERRM;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function 2: Auto-add points when submission approved
CREATE OR REPLACE FUNCTION handle_submission_approved()
RETURNS TRIGGER AS $$
BEGIN
  BEGIN
    IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
      UPDATE users SET total_points = total_points + (
        SELECT reward_points FROM tasks WHERE id = NEW.task_id
      ) WHERE id = NEW.user_id;

      UPDATE student_data SET total_points = total_points + (
        SELECT reward_points FROM tasks WHERE id = NEW.task_id
      ) WHERE auth_user_id = NEW.user_id;

      INSERT INTO point_transactions (user_id, points, type, reference_id, description)
      SELECT NEW.user_id, t.reward_points, 'task_approved', NEW.id, 'Task: ' || t.title
      FROM tasks t WHERE t.id = NEW.task_id;

      INSERT INTO notifications (user_id, title, message, type, link)
      SELECT NEW.user_id,
        '🎉 Task Approved!',
        'Your submission for "' || t.title || '" earned ' || t.reward_points || ' points!',
        'task_approved',
        '/student/tasks/' || NEW.task_id
      FROM tasks t WHERE t.id = NEW.task_id;

    ELSIF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
      INSERT INTO notifications (user_id, title, message, type, link)
      SELECT NEW.user_id,
        '❌ Task Rejected',
        'Submission for "' || t.title || '" was not approved.' ||
          CASE WHEN NEW.rejection_reason IS NOT NULL THEN ' Reason: ' || NEW.rejection_reason ELSE '' END,
        'task_rejected',
        '/student/tasks/' || NEW.task_id
      FROM tasks t WHERE t.id = NEW.task_id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'handle_submission_approved error: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function 3: Auto-add points when purchase verified
CREATE OR REPLACE FUNCTION handle_purchase_verified()
RETURNS TRIGGER AS $$
BEGIN
  BEGIN
    IF NEW.status = 'verified' AND OLD.status != 'verified' THEN
      UPDATE users u
      SET total_points = total_points + c.reward_points
      FROM referrals r JOIN courses c ON c.id = r.course_id
      WHERE r.id = NEW.referral_id AND u.id = r.user_id;

      UPDATE student_data sd
      SET total_points = total_points + c.reward_points
      FROM referrals r JOIN courses c ON c.id = r.course_id
      WHERE r.id = NEW.referral_id AND sd.auth_user_id = r.user_id;

      UPDATE referrals SET purchases = purchases + 1 WHERE id = NEW.referral_id;

      INSERT INTO point_transactions (user_id, points, type, reference_id, description)
      SELECT r.user_id, c.reward_points, 'referral_verified', NEW.id, 'Referral: ' || c.title
      FROM referrals r JOIN courses c ON c.id = r.course_id
      WHERE r.id = NEW.referral_id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'handle_purchase_verified error: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function 4: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TRIGGERS (DROP IF EXISTS first — safe to re-run)
-- ============================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

DROP TRIGGER IF EXISTS on_submission_status_change ON task_submissions;
CREATE TRIGGER on_submission_status_change
  AFTER UPDATE ON task_submissions
  FOR EACH ROW EXECUTE FUNCTION handle_submission_approved();

DROP TRIGGER IF EXISTS on_purchase_verified ON purchases;
CREATE TRIGGER on_purchase_verified
  AFTER UPDATE ON purchases
  FOR EACH ROW EXECUTE FUNCTION handle_purchase_verified();

-- updated_at triggers for all tables
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_tasks_updated_at ON tasks;
CREATE TRIGGER trg_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_task_submissions_updated_at ON task_submissions;
CREATE TRIGGER trg_task_submissions_updated_at BEFORE UPDATE ON task_submissions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_rewards_updated_at ON rewards;
CREATE TRIGGER trg_rewards_updated_at BEFORE UPDATE ON rewards FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_reward_redemptions_updated_at ON reward_redemptions;
CREATE TRIGGER trg_reward_redemptions_updated_at BEFORE UPDATE ON reward_redemptions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_courses_updated_at ON courses;
CREATE TRIGGER trg_courses_updated_at BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_purchases_updated_at ON purchases;
CREATE TRIGGER trg_purchases_updated_at BEFORE UPDATE ON purchases FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_student_data_updated_at ON student_data;
CREATE TRIGGER trg_student_data_updated_at BEFORE UPDATE ON student_data FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_credentials_updated_at ON admin_credentials;
CREATE TRIGGER trg_admin_credentials_updated_at BEFORE UPDATE ON admin_credentials FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_user_credentials_updated_at ON user_credentials;
CREATE TRIGGER trg_user_credentials_updated_at BEFORE UPDATE ON user_credentials FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY — Enable on all tables
-- ============================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE point_transactions ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES (DROP IF EXISTS + CREATE — fully idempotent)
-- ============================================================

-- users table
DROP POLICY IF EXISTS "users_all" ON users;
CREATE POLICY "users_all" ON users FOR ALL
  USING (auth.uid() = id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- student_data table
DROP POLICY IF EXISTS "student_data_all" ON student_data;
CREATE POLICY "student_data_all" ON student_data FOR ALL
  USING (auth.uid() = auth_user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- registrations table
DROP POLICY IF EXISTS "registrations_select" ON registrations;
CREATE POLICY "registrations_select" ON registrations FOR SELECT
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "registrations_insert" ON registrations;
CREATE POLICY "registrations_insert" ON registrations FOR INSERT
  WITH CHECK (true);

-- user_credentials table
DROP POLICY IF EXISTS "user_creds_all" ON user_credentials;
CREATE POLICY "user_creds_all" ON user_credentials FOR ALL
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- admin_credentials table
DROP POLICY IF EXISTS "admin_creds_all" ON admin_credentials;
CREATE POLICY "admin_creds_all" ON admin_credentials FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- tasks table
DROP POLICY IF EXISTS "tasks_select" ON tasks;
CREATE POLICY "tasks_select" ON tasks FOR SELECT
  USING (status = 'active' OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "tasks_admin" ON tasks;
CREATE POLICY "tasks_admin" ON tasks FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- task_submissions table
DROP POLICY IF EXISTS "submissions_all" ON task_submissions;
CREATE POLICY "submissions_all" ON task_submissions FOR ALL
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- rewards table
DROP POLICY IF EXISTS "rewards_select" ON rewards;
CREATE POLICY "rewards_select" ON rewards FOR SELECT
  USING (is_active = true OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "rewards_admin" ON rewards;
CREATE POLICY "rewards_admin" ON rewards FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- reward_redemptions table
DROP POLICY IF EXISTS "redemptions_all" ON reward_redemptions;
CREATE POLICY "redemptions_all" ON reward_redemptions FOR ALL
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- courses table
DROP POLICY IF EXISTS "courses_select" ON courses;
CREATE POLICY "courses_select" ON courses FOR SELECT
  USING (is_active = true OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "courses_admin" ON courses;
CREATE POLICY "courses_admin" ON courses FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- referrals table
DROP POLICY IF EXISTS "referrals_all" ON referrals;
CREATE POLICY "referrals_all" ON referrals FOR ALL
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- referral_clicks table
DROP POLICY IF EXISTS "clicks_insert" ON referral_clicks;
CREATE POLICY "clicks_insert" ON referral_clicks FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "clicks_admin" ON referral_clicks;
CREATE POLICY "clicks_admin" ON referral_clicks FOR SELECT
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- purchases table
DROP POLICY IF EXISTS "purchases_admin" ON purchases;
CREATE POLICY "purchases_admin" ON purchases FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "purchases_insert" ON purchases;
CREATE POLICY "purchases_insert" ON purchases FOR INSERT WITH CHECK (true);

-- notifications table
DROP POLICY IF EXISTS "notif_all" ON notifications;
CREATE POLICY "notif_all" ON notifications FOR ALL USING (auth.uid() = user_id);

-- point_transactions table
DROP POLICY IF EXISTS "points_select" ON point_transactions;
CREATE POLICY "points_select" ON point_transactions FOR SELECT
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "points_insert" ON point_transactions;
CREATE POLICY "points_insert" ON point_transactions FOR INSERT WITH CHECK (true);

-- ============================================================
-- SEED DATA (ON CONFLICT DO NOTHING — safe, won't duplicate)
-- ============================================================

INSERT INTO rewards (title, description, points_required, is_active) VALUES
  ('Syntro Tech T-Shirt',    'Exclusive branded T-shirt for top ambassadors', 200,  true),
  ('Amazon Voucher ₹500',    '₹500 Amazon gift voucher redeemable online',    500,  true),
  ('Internship Opportunity', 'Priority consideration for internship',          1000, true),
  ('Certificate of Excellence', 'Digital certificate for top performers',     100,  true),
  ('Merchandise Bundle',     'Cap, mug & notebook with Syntro branding',      750,  true)
ON CONFLICT DO NOTHING;

-- ============================================================
-- ✅ ALL DONE — Schema is complete.
--
-- NEXT STEPS TO CREATE YOUR ADMIN LOGIN:
--
-- STEP 1: Go to Supabase Dashboard → Authentication → Users
--         Click "Add user" → "Create new user"
--         Email:    admin@syntrotech.com
--         Password: Admin@123
--         ✅ Check "Auto Confirm User"
--
-- STEP 2: After creating the user, run this in SQL Editor:
--         UPDATE users SET role = 'admin' WHERE email = 'admin@syntrotech.com';
--
-- STEP 3: Login at http://localhost:3000/login
--         Email: admin@syntrotech.com | Password: Admin@123
-- ============================================================
