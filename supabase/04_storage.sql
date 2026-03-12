-- ============================================================
-- COACHSTACK — STORAGE BUCKETS
-- Run in Supabase SQL Editor
-- ============================================================

-- Create buckets
insert into storage.buckets (id, name, public, file_size_limit)
values 
  ('materials', 'materials', false, 52428800),   -- 50MB max
  ('avatars', 'avatars', true, 5242880)           -- 5MB max, public for display
on conflict (id) do nothing;

-- Storage RLS Policies for materials bucket
create policy "Authenticated users can upload materials"
  on storage.objects for insert
  with check (
    bucket_id = 'materials'
    and auth.role() = 'authenticated'
  );

create policy "Users can view own institute materials"
  on storage.objects for select
  using (
    bucket_id = 'materials'
    and auth.role() = 'authenticated'
  );

create policy "Users can delete own uploads"
  on storage.objects for delete
  using (
    bucket_id = 'materials'
    and auth.role() = 'authenticated'
  );

-- Storage RLS Policies for avatars bucket
create policy "Anyone can view avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Authenticated users can upload avatars"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
  );

create policy "Users can update own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
  );
