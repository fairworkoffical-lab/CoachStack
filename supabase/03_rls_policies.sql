-- ============================================================
-- COACHSTACK — ROW LEVEL SECURITY POLICIES
-- Run after schema + indexes
-- ============================================================

-- Enable RLS on all tables
alter table institutes enable row level security;
alter table profiles enable row level security;
alter table batches enable row level security;
alter table students enable row level security;
alter table attendance enable row level security;
alter table tests enable row level security;
alter table test_results enable row level security;
alter table fee_transactions enable row level security;
alter table materials enable row level security;
alter table announcements enable row level security;


-- =====================
-- HELPER: Get current user's institute_id
-- =====================
create or replace function get_my_institute_id()
returns uuid
language sql
stable
security definer
as $$
  select institute_id from profiles where id = auth.uid()
$$;

-- Helper: Get current user's role
create or replace function get_my_role()
returns text
language sql
stable
security definer
as $$
  select role from profiles where id = auth.uid()
$$;


-- =====================
-- INSTITUTES
-- =====================
create policy "Users can view own institute"
  on institutes for select
  using (id = get_my_institute_id());

create policy "Owner can update own institute"
  on institutes for update
  using (id = get_my_institute_id() and get_my_role() = 'owner');

-- Allow insert during signup (service role handles this, but also for auth trigger)
create policy "Allow institute creation"
  on institutes for insert
  with check (true);


-- =====================
-- PROFILES
-- =====================
create policy "Read own institute profiles"
  on profiles for select
  using (institute_id = get_my_institute_id());

create policy "Update own profile"
  on profiles for update
  using (id = auth.uid());

-- Allow profile creation during signup
create policy "Allow profile creation"
  on profiles for insert
  with check (true);


-- =====================
-- BATCHES (full institute isolation)
-- =====================
create policy "Institute isolation on batches"
  on batches for select
  using (institute_id = get_my_institute_id());

create policy "Owner/Admin can insert batches"
  on batches for insert
  with check (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner/Admin can update batches"
  on batches for update
  using (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner can delete batches"
  on batches for delete
  using (
    institute_id = get_my_institute_id()
    and get_my_role() = 'owner'
  );


-- =====================
-- STUDENTS (owner/admin write)
-- =====================
create policy "Institute isolation on students"
  on students for select
  using (institute_id = get_my_institute_id());

create policy "Owner/Admin can insert students"
  on students for insert
  with check (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner/Admin can update students"
  on students for update
  using (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner can delete students"
  on students for delete
  using (
    institute_id = get_my_institute_id()
    and get_my_role() = 'owner'
  );


-- =====================
-- ATTENDANCE (all roles can write)
-- =====================
create policy "Institute isolation on attendance"
  on attendance for select
  using (institute_id = get_my_institute_id());

create policy "All roles can mark attendance"
  on attendance for insert
  with check (institute_id = get_my_institute_id());

create policy "All roles can update attendance"
  on attendance for update
  using (institute_id = get_my_institute_id());


-- =====================
-- TESTS (all roles can write)
-- =====================
create policy "Institute isolation on tests"
  on tests for select
  using (institute_id = get_my_institute_id());

create policy "All roles can create tests"
  on tests for insert
  with check (institute_id = get_my_institute_id());

create policy "All roles can update tests"
  on tests for update
  using (institute_id = get_my_institute_id());

create policy "Owner can delete tests"
  on tests for delete
  using (
    institute_id = get_my_institute_id()
    and get_my_role() = 'owner'
  );


-- =====================
-- TEST RESULTS (all roles can write)
-- =====================
-- test_results don't have institute_id directly, join through tests
create policy "Institute isolation on test_results"
  on test_results for select
  using (
    test_id in (select id from tests where institute_id = get_my_institute_id())
  );

create policy "All roles can insert test_results"
  on test_results for insert
  with check (
    test_id in (select id from tests where institute_id = get_my_institute_id())
  );

create policy "All roles can update test_results"
  on test_results for update
  using (
    test_id in (select id from tests where institute_id = get_my_institute_id())
  );


-- =====================
-- FEE TRANSACTIONS (owner/admin only)
-- =====================
create policy "Owner/Admin can read fees"
  on fee_transactions for select
  using (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner/Admin can insert fees"
  on fee_transactions for insert
  with check (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner/Admin can update fees"
  on fee_transactions for update
  using (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );


-- =====================
-- MATERIALS (all roles can write)
-- =====================
create policy "Institute isolation on materials"
  on materials for select
  using (institute_id = get_my_institute_id());

create policy "All roles can upload materials"
  on materials for insert
  with check (institute_id = get_my_institute_id());

create policy "All roles can update materials"
  on materials for update
  using (institute_id = get_my_institute_id());

create policy "Owner can delete materials"
  on materials for delete
  using (
    institute_id = get_my_institute_id()
    and get_my_role() = 'owner'
  );


-- =====================
-- ANNOUNCEMENTS (owner/admin write)
-- =====================
create policy "Institute isolation on announcements"
  on announcements for select
  using (institute_id = get_my_institute_id());

create policy "Owner/Admin can create announcements"
  on announcements for insert
  with check (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner/Admin can update announcements"
  on announcements for update
  using (
    institute_id = get_my_institute_id()
    and get_my_role() in ('owner', 'admin')
  );

create policy "Owner can delete announcements"
  on announcements for delete
  using (
    institute_id = get_my_institute_id()
    and get_my_role() = 'owner'
  );
