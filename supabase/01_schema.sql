-- ============================================================
-- COACHSTACK — FULL DATABASE SCHEMA
-- Run this in Supabase SQL Editor to set up all tables
-- ============================================================

-- 1. INSTITUTES
create table if not exists institutes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_name text not null,
  phone text,
  address text,
  pincode text,
  city text,
  state text,
  plan text default 'trial',  -- 'trial' | 'starter' | 'growth' | 'pro' | 'institute_plus'
  trial_ends_at timestamptz default (now() + interval '28 days'),
  is_active boolean default true,
  onboarding_steps jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 2. USER PROFILES
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  institute_id uuid references institutes(id) on delete cascade,
  full_name text,
  role text not null,  -- 'owner' | 'admin' | 'teacher'
  email text,
  avatar_url text,
  created_at timestamptz default now()
);

-- 3. BATCHES
create table if not exists batches (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id) on delete cascade,
  name text not null,
  subject text,
  teacher_id uuid references profiles(id),
  schedule text,
  max_students int default 60,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 4. STUDENTS (fee_paid removed — computed as SUM of fee_transactions)
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id) on delete cascade,
  batch_id uuid references batches(id),
  full_name text not null,
  parent_name text,
  parent_email text,
  parent_phone text,
  date_of_birth date,
  enrollment_date date default current_date,
  total_fee numeric(10,2) default 0,
  is_active boolean default true,
  deactivated_at timestamptz,  -- for retention tracking
  created_at timestamptz default now()
);

-- 5. ATTENDANCE
create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id) on delete cascade,
  batch_id uuid references batches(id),
  student_id uuid references students(id) on delete cascade,
  date date not null,
  status text not null,  -- 'present' | 'absent' | 'late'
  marked_by uuid references profiles(id),
  created_at timestamptz default now(),
  unique(student_id, batch_id, date)
);

-- 6. TESTS
create table if not exists tests (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id) on delete cascade,
  batch_id uuid references batches(id),
  title text not null,
  subject text,
  test_date date,
  max_marks numeric(6,2) default 100,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- 7. TEST RESULTS
create table if not exists test_results (
  id uuid primary key default gen_random_uuid(),
  test_id uuid references tests(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  marks_obtained numeric(6,2),
  remarks text,
  created_at timestamptz default now(),
  unique(test_id, student_id)
);

-- 8. FEE TRANSACTIONS
create table if not exists fee_transactions (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  amount numeric(10,2) not null,
  payment_method text,  -- 'upi' | 'cash' | 'bank_transfer' | 'cheque'
  payment_date date default current_date,
  reference_id text,
  recorded_by uuid references profiles(id),
  notes text,
  created_at timestamptz default now()
);

-- 9. STUDY MATERIALS
create table if not exists materials (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id) on delete cascade,
  batch_id uuid references batches(id),
  title text not null,
  subject text,
  file_url text,
  file_type text,  -- 'pdf' | 'video_link' | 'image' | 'doc'
  uploaded_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- 10. ANNOUNCEMENTS
create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id) on delete cascade,
  batch_id uuid references batches(id),
  title text not null,
  body text,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);
