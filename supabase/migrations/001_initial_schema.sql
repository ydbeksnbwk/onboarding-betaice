-- ============================================================
-- BETA ICE ACADEMY — Initial PostgreSQL Schema & RLS Policies
-- All 24 core tables + platform_settings
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS (maps to auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'employee')) DEFAULT 'employee',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BRANCHES
CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  coverage_area TEXT NOT NULL,
  operational_year INTEGER NOT NULL DEFAULT 2022,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. DEPARTMENTS
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. EMPLOYEES
CREATE TABLE IF NOT EXISTS public.employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  employee_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  position TEXT NOT NULL DEFAULT 'Sales Delivery',
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  shift TEXT NOT NULL CHECK (shift IN ('Shift 1', 'Shift 2')) DEFAULT 'Shift 1',
  employment_status TEXT NOT NULL DEFAULT 'Onboarding',
  onboarding_status TEXT NOT NULL CHECK (
    onboarding_status IN ('Not Started', 'In Progress', 'Waiting for Assessment', 'Needs Improvement', 'Completed')
  ) DEFAULT 'Not Started',
  daily_report_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TRAINING MODULES
CREATE TABLE IF NOT EXISTS public.training_modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_number INTEGER UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'Onboarding',
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  estimated_minutes INTEGER NOT NULL DEFAULT 30,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. LESSONS
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID NOT NULL REFERENCES public.training_modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('text', 'video', 'pdf', 'interactive', 'checklist')) DEFAULT 'text',
  content_markdown TEXT,
  media_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 1,
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(module_id, slug)
);

-- 7. LESSON PROGRESS
CREATE TABLE IF NOT EXISTS public.lesson_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES public.training_modules(id) ON DELETE CASCADE,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(employee_id, lesson_id)
);

-- 8. SOP DOCUMENTS
CREATE TABLE IF NOT EXISTS public.sop_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  shift_label TEXT NOT NULL CHECK (shift_label IN ('Shift 1', 'Shift 2', 'Umum')) DEFAULT 'Umum',
  version TEXT NOT NULL DEFAULT 'v1.0',
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_ramadhan_sop BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  file_url TEXT NOT NULL,
  summary TEXT,
  procedures JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. QUIZZES
CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES public.training_modules(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  is_final_assessment BOOLEAN NOT NULL DEFAULT FALSE,
  passing_grade INTEGER NOT NULL DEFAULT 75 CHECK (passing_grade >= 0 AND passing_grade <= 100),
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  show_correct_answers BOOLEAN NOT NULL DEFAULT TRUE,
  weight_percent INTEGER NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. QUIZ QUESTIONS
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL CHECK (
    question_type IN ('multiple_choice', 'true_false', 'case_study', 'calculation', 'situational')
  ) DEFAULT 'multiple_choice',
  question_text TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  points INTEGER NOT NULL DEFAULT 10,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. QUIZ ATTEMPTS
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  score NUMERIC(6,2) NOT NULL DEFAULT 0,
  max_score NUMERIC(6,2) NOT NULL DEFAULT 0,
  percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. SIMULATIONS
CREATE TABLE IF NOT EXISTS public.simulations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  scenario TEXT NOT NULL,
  instruction TEXT NOT NULL,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  max_score INTEGER NOT NULL DEFAULT 100,
  sort_order INTEGER NOT NULL DEFAULT 1,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. SIMULATION RESULTS
CREATE TABLE IF NOT EXISTS public.simulation_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  simulation_id UUID NOT NULL REFERENCES public.simulations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  selected_actions JSONB NOT NULL DEFAULT '{}'::jsonb,
  score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 100,
  feedback TEXT,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. REPORT PRACTICE (Training data ONLY - strictly isolated from daily_reports)
CREATE TABLE IF NOT EXISTS public.report_practice (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  practice_title TEXT NOT NULL DEFAULT 'Latihan Laporan Harian',
  sales_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  stock_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  cash_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  calculated_omset NUMERIC(14,2) NOT NULL DEFAULT 0,
  calculated_cash_real NUMERIC(14,2) NOT NULL DEFAULT 0,
  is_accurate BOOLEAN NOT NULL DEFAULT FALSE,
  feedback TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. DAILY REPORTS (Production Operational Data)
CREATE TABLE IF NOT EXISTS public.daily_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  report_date DATE NOT NULL DEFAULT CURRENT_DATE,
  route_jalur TEXT NOT NULL,
  shift TEXT NOT NULL CHECK (shift IN ('Shift 1', 'Shift 2', 'PAGI', 'SORE')),
  armada TEXT NOT NULL,
  status TEXT NOT NULL CHECK (
    status IN ('Draft', 'Submitted', 'Under Review', 'Revision Required', 'Approved')
  ) DEFAULT 'Draft',
  total_qty INTEGER NOT NULL DEFAULT 0,
  total_sales NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_cash_real NUMERIC(14,2) NOT NULL DEFAULT 0,
  revision_notes TEXT,
  reviewed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. DAILY REPORT SALES
CREATE TABLE IF NOT EXISTS public.daily_report_sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.daily_reports(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,
  outlet_name TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 0,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(14,2) NOT NULL DEFAULT 0,
  notes TEXT
);

-- 17. DAILY REPORT STOCK
CREATE TABLE IF NOT EXISTS public.daily_report_stock (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID UNIQUE NOT NULL REFERENCES public.daily_reports(id) ON DELETE CASCADE,
  total_stok_awal INTEGER NOT NULL DEFAULT 0,
  sisa_stok_sebelumnya INTEGER NOT NULL DEFAULT 0,
  sisa_stok_akhir INTEGER NOT NULL DEFAULT 0,
  es_bagus INTEGER NOT NULL DEFAULT 0,
  beta_ice_tube INTEGER NOT NULL DEFAULT 0,
  bintang INTEGER NOT NULL DEFAULT 0,
  ungaran INTEGER NOT NULL DEFAULT 0,
  event_qty INTEGER NOT NULL DEFAULT 0,
  oper_stok INTEGER NOT NULL DEFAULT 0,
  repack INTEGER NOT NULL DEFAULT 0,
  calculated_omset_qty INTEGER NOT NULL DEFAULT 0
);

-- 18. DAILY REPORT CASH
CREATE TABLE IF NOT EXISTS public.daily_report_cash (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID UNIQUE NOT NULL REFERENCES public.daily_reports(id) ON DELETE CASCADE,
  omset_debet NUMERIC(14,2) NOT NULL DEFAULT 0,
  kelebihan_miss_debet NUMERIC(14,2) NOT NULL DEFAULT 0,
  kelebihan_miss_kredit NUMERIC(14,2) NOT NULL DEFAULT 0,
  belum_lunas_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  tagih_bl_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  pengeluaran_bensin NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_debet NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_kredit NUMERIC(14,2) NOT NULL DEFAULT 0,
  cash_real NUMERIC(14,2) NOT NULL DEFAULT 0,
  notes TEXT
);

-- 19. REPORT ATTACHMENTS
CREATE TABLE IF NOT EXISTS public.report_attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.daily_reports(id) ON DELETE CASCADE,
  attachment_type TEXT NOT NULL CHECK (
    attachment_type IN ('nota_bensin', 'bar_bensin_before', 'bar_bensin_after', 'bongkaran', 'depo_before', 'depo_after', 'other')
  ),
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  uploaded_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. PRACTICAL ASSESSMENTS
CREATE TABLE IF NOT EXISTS public.practical_assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  evaluator_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  evaluator_name TEXT NOT NULL,
  assessment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  overall_status TEXT NOT NULL CHECK (
    overall_status IN ('Not Assessed', 'In Progress', 'Passed', 'Needs Improvement')
  ) DEFAULT 'Not Assessed',
  total_score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 140,
  passing_threshold INTEGER NOT NULL DEFAULT 105,
  trainer_notes TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. PRACTICAL ASSESSMENT ITEMS
CREATE TABLE IF NOT EXISTS public.practical_assessment_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id UUID NOT NULL REFERENCES public.practical_assessments(id) ON DELETE CASCADE,
  item_number INTEGER NOT NULL,
  criterion TEXT NOT NULL,
  status TEXT NOT NULL CHECK (
    status IN ('Not Assessed', 'In Progress', 'Passed', 'Needs Improvement')
  ) DEFAULT 'Not Assessed',
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 10),
  max_score INTEGER NOT NULL DEFAULT 10,
  notes TEXT,
  evidence_photo_url TEXT
);

-- 22. CERTIFICATES
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID UNIQUE NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  certificate_number TEXT UNIQUE NOT NULL,
  employee_name TEXT NOT NULL,
  position TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  graduation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  issued_by_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Issued', 'Revoked')) DEFAULT 'Issued',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('info', 'important', 'urgent')) DEFAULT 'info',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 25. PLATFORM SETTINGS (Logo, Company Info, Operational Feature Flags)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- HELPER FUNCTIONS FOR RLS
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.current_employee_id()
RETURNS UUID AS $$
  SELECT id FROM public.employees WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sop_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_practice ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_report_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_report_stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_report_cash ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practical_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practical_assessment_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Users & Employees
CREATE POLICY "Users read own or admin all" ON public.users FOR SELECT USING (id = auth.uid() OR public.is_admin());
CREATE POLICY "Admin manage users" ON public.users FOR ALL USING (public.is_admin());

CREATE POLICY "Employees read own or admin all" ON public.employees FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Employees update own basic" ON public.employees FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admin manage employees" ON public.employees FOR ALL USING (public.is_admin());

-- Reference & Learning Content (readable by authenticated users, editable by admin)
CREATE POLICY "Auth read branches" ON public.branches FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage branches" ON public.branches FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read departments" ON public.departments FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage departments" ON public.departments FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read modules" ON public.training_modules FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage modules" ON public.training_modules FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read lessons" ON public.lessons FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage lessons" ON public.lessons FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read sop" ON public.sop_documents FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage sop" ON public.sop_documents FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read quizzes" ON public.quizzes FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage quizzes" ON public.quizzes FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read questions" ON public.quiz_questions FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage questions" ON public.quiz_questions FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read simulations" ON public.simulations FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage simulations" ON public.simulations FOR ALL USING (public.is_admin());

CREATE POLICY "Auth read announcements" ON public.announcements FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage announcements" ON public.announcements FOR ALL USING (public.is_admin());

CREATE POLICY "Public read platform_settings" ON public.platform_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage platform_settings" ON public.platform_settings FOR ALL USING (public.is_admin());

-- Employee-owned records (strictly isolated per employee, admin can read/manage all)
CREATE POLICY "Own lesson_progress" ON public.lesson_progress FOR ALL USING (employee_id = public.current_employee_id() OR public.is_admin());
CREATE POLICY "Own quiz_attempts" ON public.quiz_attempts FOR ALL USING (employee_id = public.current_employee_id() OR public.is_admin());
CREATE POLICY "Own simulation_results" ON public.simulation_results FOR ALL USING (employee_id = public.current_employee_id() OR public.is_admin());
CREATE POLICY "Own report_practice" ON public.report_practice FOR ALL USING (employee_id = public.current_employee_id() OR public.is_admin());

CREATE POLICY "Own daily_reports" ON public.daily_reports FOR SELECT USING (employee_id = public.current_employee_id() OR public.is_admin());
CREATE POLICY "Insert own daily_reports" ON public.daily_reports FOR INSERT WITH CHECK (employee_id = public.current_employee_id() OR public.is_admin());
CREATE POLICY "Update own unapproved daily_reports" ON public.daily_reports FOR UPDATE USING (
  (employee_id = public.current_employee_id() AND status <> 'Approved') OR public.is_admin()
);
CREATE POLICY "Admin delete daily_reports" ON public.daily_reports FOR DELETE USING (public.is_admin());

CREATE POLICY "Own daily_report_sales" ON public.daily_report_sales FOR ALL USING (
  EXISTS (SELECT 1 FROM public.daily_reports r WHERE r.id = report_id AND (r.employee_id = public.current_employee_id() OR public.is_admin()))
);
CREATE POLICY "Own daily_report_stock" ON public.daily_report_stock FOR ALL USING (
  EXISTS (SELECT 1 FROM public.daily_reports r WHERE r.id = report_id AND (r.employee_id = public.current_employee_id() OR public.is_admin()))
);
CREATE POLICY "Own daily_report_cash" ON public.daily_report_cash FOR ALL USING (
  EXISTS (SELECT 1 FROM public.daily_reports r WHERE r.id = report_id AND (r.employee_id = public.current_employee_id() OR public.is_admin()))
);
CREATE POLICY "Own report_attachments" ON public.report_attachments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.daily_reports r WHERE r.id = report_id AND (r.employee_id = public.current_employee_id() OR public.is_admin()))
);

CREATE POLICY "Read own practical_assessments" ON public.practical_assessments FOR SELECT USING (employee_id = public.current_employee_id() OR public.is_admin());
CREATE POLICY "Admin manage practical_assessments" ON public.practical_assessments FOR ALL USING (public.is_admin());

CREATE POLICY "Read own practical_items" ON public.practical_assessment_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.practical_assessments a WHERE a.id = assessment_id AND (a.employee_id = public.current_employee_id() OR public.is_admin()))
);
CREATE POLICY "Admin manage practical_items" ON public.practical_assessment_items FOR ALL USING (public.is_admin());

CREATE POLICY "Read own certificates" ON public.certificates FOR SELECT USING (employee_id = public.current_employee_id() OR public.is_admin());
CREATE POLICY "Admin manage certificates" ON public.certificates FOR ALL USING (public.is_admin());

CREATE POLICY "Admin read audit_logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Auth insert audit_logs" ON public.audit_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
