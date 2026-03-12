// CoachStack — TypeScript types matching Supabase schema

export type Role = 'owner' | 'admin' | 'teacher';
export type Plan = 'trial' | 'starter' | 'growth' | 'pro' | 'institute_plus';
export type AttendanceStatus = 'present' | 'absent' | 'late';
export type PaymentMethod = 'upi' | 'cash' | 'bank_transfer' | 'cheque';
export type FileType = 'pdf' | 'video_link' | 'image' | 'doc';

export interface Institute {
  id: string;
  name: string;
  owner_name: string;
  email?: string;
  phone?: string;
  address?: string;
  pincode?: string;
  city: string | null;
  state: string | null;
  plan: Plan;
  trial_ends_at: string;
  is_active: boolean;
  onboarding_steps: string[];
  created_at: string;
}

export interface Profile {
  id: string;
  institute_id: string;
  full_name: string | null;
  role: Role;
  email: string | null;
  avatar_url: string | null;
  is_active?: boolean;
  created_at: string;
}

export interface Batch {
  id: string;
  institute_id: string;
  name: string;
  subject: string | null;
  teacher_id: string | null;
  schedule: string | null;
  max_students: number;
  is_active: boolean;
  created_at: string;
}

export interface Student {
  id: string;
  institute_id: string;
  batch_id: string | null;
  full_name: string;
  parent_name: string | null;
  parent_email: string | null;
  parent_phone: string | null;
  date_of_birth: string | null;
  enrollment_date: string;
  total_fee: number;
  is_active: boolean;
  deactivated_at: string | null;
  created_at: string;
  // Computed (not stored)
  fee_paid?: number;
  fee_due?: number;
}

export interface Attendance {
  id: string;
  institute_id: string;
  batch_id: string;
  student_id: string;
  date: string;
  status: AttendanceStatus;
  marked_by: string | null;
  created_at: string;
}

export interface Test {
  id: string;
  institute_id: string;
  batch_id: string;
  title: string;
  subject: string | null;
  test_date: string | null;
  max_marks: number;
  created_by: string | null;
  created_at: string;
}

export interface TestResult {
  id: string;
  test_id: string;
  student_id: string;
  marks_obtained: number | null;
  remarks: string | null;
  created_at: string;
}

export interface FeeTransaction {
  id: string;
  institute_id: string;
  student_id: string;
  amount: number;
  payment_method: PaymentMethod | null;
  payment_date: string;
  reference_id: string | null;
  recorded_by: string | null;
  notes: string | null;
  created_at: string;
}

export interface Material {
  id: string;
  institute_id: string;
  batch_id: string | null;
  title: string;
  subject: string | null;
  file_url: string | null;
  file_type: FileType | null;
  uploaded_by: string | null;
  created_at: string;
}

export interface Announcement {
  id: string;
  institute_id: string;
  batch_id: string | null;
  title: string;
  body: string | null;
  created_by: string | null;
  created_at: string;
}

// Helper types for joined / enriched data
export interface StudentWithFees extends Student {
  fee_paid: number;
  fee_due: number;
  batch_name?: string;
}

export interface TestWithStats extends Test {
  results_count: number;
  average_score: number;
  highest_score: number;
  lowest_score: number;
}

export interface BatchWithTeacher extends Batch {
  teacher_name?: string;
  student_count?: number;
}
