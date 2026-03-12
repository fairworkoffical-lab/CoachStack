-- ============================================================
-- COACHSTACK — INDEXES
-- Run after schema creation
-- ============================================================

create index if not exists idx_profiles_institute on profiles(institute_id);
create index if not exists idx_batches_institute on batches(institute_id);
create index if not exists idx_students_institute on students(institute_id);
create index if not exists idx_students_batch on students(batch_id);
create index if not exists idx_attendance_institute on attendance(institute_id);
create index if not exists idx_attendance_batch on attendance(batch_id);
create index if not exists idx_attendance_student on attendance(student_id);
create index if not exists idx_attendance_date on attendance(date);
create index if not exists idx_tests_institute on tests(institute_id);
create index if not exists idx_tests_batch on tests(batch_id);
create index if not exists idx_test_results_test on test_results(test_id);
create index if not exists idx_test_results_student on test_results(student_id);
create index if not exists idx_fee_transactions_institute on fee_transactions(institute_id);
create index if not exists idx_fee_transactions_student on fee_transactions(student_id);
create index if not exists idx_materials_institute on materials(institute_id);
create index if not exists idx_materials_batch on materials(batch_id);
create index if not exists idx_announcements_institute on announcements(institute_id);
