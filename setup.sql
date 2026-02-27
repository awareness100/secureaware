-- ================================================================
--  setup.sql  — إعداد قاعدة بيانات Supabase كاملاً
--  انسخ هذا الملف كاملاً في: Supabase > SQL Editor > New Query
-- ================================================================

-- ─── 1. الجداول ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  year_or_date TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  duration_minutes INT DEFAULT 15,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]',
  correct_option_index INT NOT NULL DEFAULT 0,
  correct_explanation TEXT DEFAULT '',
  wrong_explanation TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  total_questions INT DEFAULT 0,
  total_correct INT DEFAULT 0,
  total_wrong INT DEFAULT 0,
  score_percent FLOAT DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS test_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES test_sessions(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  selected_option_index INT,
  is_correct BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 2. تفعيل RLS ───────────────────────────────────────────

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_answers ENABLE ROW LEVEL SECURITY;

-- ─── 3. سياسات الأمان RLS ──────────────────────────────────

-- Profiles
DROP POLICY IF EXISTS "users_own_profile" ON profiles;
CREATE POLICY "users_own_profile" ON profiles
  FOR ALL USING (auth.uid() = user_id);

-- Assessments: يقرأ الجميع المنشورة، الأدمن يدير الكل
DROP POLICY IF EXISTS "read_published_assessments" ON assessments;
CREATE POLICY "read_published_assessments" ON assessments
  FOR SELECT USING (
    status = 'published'
    OR EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "admin_manage_assessments" ON assessments;
CREATE POLICY "admin_manage_assessments" ON assessments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Questions
DROP POLICY IF EXISTS "read_questions" ON questions;
CREATE POLICY "read_questions" ON questions
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "admin_manage_questions" ON questions;
CREATE POLICY "admin_manage_questions" ON questions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Sessions
DROP POLICY IF EXISTS "sessions_policy" ON test_sessions;
CREATE POLICY "sessions_policy" ON test_sessions
  FOR ALL USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Answers
DROP POLICY IF EXISTS "answers_policy" ON test_answers;
CREATE POLICY "answers_policy" ON test_answers
  FOR ALL USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- ─── 4. Trigger: إنشاء profile تلقائياً عند التسجيل ────────

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, role, full_name)
  VALUES (
    NEW.id,
    'user',
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();


-- ================================================================
--  ⚠️ تعيين Admin — اتبع الخطوات التالية:
-- ================================================================
--
-- الخطوة 1: سجّل دخولك أولاً عبر المنصة ببريدك الإلكتروني
--
-- الخطوة 2: اذهب إلى:
--   Supabase Dashboard > Authentication > Users
--   انسخ قيمة "User UID" الخاصة بك
--
-- الخطوة 3: شغّل هذا الأمر (استبدل YOUR-EMAIL بعنوان بريدك):

/*
UPDATE profiles
SET role = 'admin'
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'YOUR-EMAIL@domain.com'
);
*/

-- أو مباشرةً بالـ UUID (إذا عرفت UUID):
/*
UPDATE profiles
SET role = 'admin'
WHERE user_id = 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx';
*/

-- للتحقق:
-- SELECT user_id, role, full_name FROM profiles;


-- ─── 5. بيانات تجريبية (اختياري) ───────────────────────────

INSERT INTO assessments (title, description, year_or_date, status, duration_minutes)
VALUES
  ('قياس محاكاة الوعي الأمني', 'تقييم شامل للمعرفة بأساليب التصيد الإلكتروني', '2025', 'published', 10),
  ('قياس الهندسة الاجتماعية', 'تقييم القدرة على التعرف على هجمات التلاعب النفسي', '2025', 'published', 12),
  ('قياس التصيد عبر البريد', 'اختبار متخصص في التعرف على رسائل التصيد', '2025', 'draft', 8)
ON CONFLICT DO NOTHING;
