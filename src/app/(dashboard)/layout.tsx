'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Sidebar } from '@/components/shared/Sidebar';
import { Topbar } from '@/components/shared/Topbar';
import { MobileNav } from '@/components/shared/MobileNav';
import { UpgradeWall } from '@/components/features/UpgradeWall';
import { Toaster } from 'sonner';
import type { Institute, Profile, Batch, Student, Attendance, Test, TestResult, FeeTransaction, Material, Announcement } from '@/types/database';

// ============================================================
// CONTEXT TYPE — with mutation functions
// ============================================================
interface AppContextType {
  institute: Institute;
  profile: Profile;
  profiles: Profile[];
  batches: Batch[];
  students: Student[];
  attendance: Attendance[];
  tests: Test[];
  testResults: TestResult[];
  feeTransactions: FeeTransaction[];
  materials: Material[];
  announcements: Announcement[];
  // Mutation functions
  updateInstitute: (updates: Partial<Institute>) => void;
  addBatch: (batch: Batch) => void;
  updateBatch: (id: string, updates: Partial<Batch>) => void;
  archiveBatch: (id: string) => void;
  addStudent: (student: Student) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  addAttendance: (records: Attendance[]) => void;
  addTest: (test: Test) => void;
  addTestResults: (results: TestResult[]) => void;
  updateTestResults: (testId: string, results: TestResult[]) => void;
  addFeeTransaction: (tx: FeeTransaction) => void;
  addMaterial: (material: Material) => void;
  addAnnouncement: (a: Announcement) => void;
  getStudentFeePaid: (studentId: string) => number;
  addProfile: (profile: Profile) => void;
  removeProfile: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within DashboardLayout');
  return ctx;
}

// Page title mapping
function getPageTitle(pathname: string): string {
  const titles: Record<string, string> = {
    '/': 'Dashboard',
    '/batches': 'Batches',
    '/students': 'Students',
    '/attendance': 'Attendance',
    '/tests': 'Tests & Scores',
    '/fees': 'Fees',
    '/materials': 'Study Materials',
    '/announcements': 'Announcements',
    '/reports': 'Reports',
    '/settings': 'Settings',
  };
  if (titles[pathname]) return titles[pathname];
  for (const [path, title] of Object.entries(titles)) {
    if (path !== '/' && pathname.startsWith(path)) return title;
  }
  return 'Dashboard';
}

// Read personalization from localStorage (set during signup)
function getLocalStoragePersonalization(): Partial<{ instituteName: string; ownerName: string; phone: string; address: string; city: string; state: string; pincode: string }> {
  if (typeof window === 'undefined') return {};
  return {
    instituteName: localStorage.getItem('cs_institute_name') || undefined,
    ownerName: localStorage.getItem('cs_owner_name') || undefined,
    phone: localStorage.getItem('cs_phone') || undefined,
    address: localStorage.getItem('cs_address') || undefined,
    city: localStorage.getItem('cs_city') || undefined,
    state: localStorage.getItem('cs_state') || undefined,
    pincode: localStorage.getItem('cs_pincode') || undefined,
  };
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  // Personalize demo data with localStorage if available
  const personalized = getLocalStoragePersonalization();
  const initialInstitute: Institute = {
    id: '',
    name: 'My Institute',
    owner_name: 'Owner',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    created_at: new Date().toISOString(),
    plan: 'trial',
    trial_ends_at: '',
    is_active: true,
    onboarding_steps: [],
    ...(personalized.instituteName && { name: personalized.instituteName }),
    ...(personalized.ownerName && { owner_name: personalized.ownerName }),
    ...(personalized.phone && { phone: personalized.phone }),
    ...(personalized.address && { address: personalized.address }),
    ...(personalized.city && { city: personalized.city }),
    ...(personalized.state && { state: personalized.state }),
    ...(personalized.pincode && { pincode: personalized.pincode }),
  };
  const initialProfile: Profile = {
    id: '',
    institute_id: '',
    role: 'owner',
    full_name: 'Administrator',
    email: '',
    avatar_url: null,
    created_at: new Date().toISOString(),
    ...(personalized.ownerName && { full_name: personalized.ownerName }),
  };

  // ---- Mutable state for all data ----
  const [institute, setInstitute] = useState<Institute>(initialInstitute);
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [feeTransactions, setFeeTransactions] = useState<FeeTransaction[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const [loading, setLoading] = useState(true);
  const [showUpgradeWall, setShowUpgradeWall] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pageTitle, setPageTitle] = useState('Dashboard');

  // ---- Mutation functions ----
  const updateInstitute = useCallback((updates: Partial<Institute>) => {
    setInstitute(prev => ({ ...prev, ...updates }));
  }, []);

  const addBatch = useCallback((batch: Batch) => {
    setBatches(prev => [...prev, batch]);
  }, []);

  const updateBatch = useCallback((id: string, updates: Partial<Batch>) => {
    setBatches(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  }, []);

  const archiveBatch = useCallback((id: string) => {
    setBatches(prev => prev.map(b => b.id === id ? { ...b, is_active: false } : b));
  }, []);

  const addStudent = useCallback((student: Student) => {
    setStudents(prev => [...prev, student]);
  }, []);

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  }, []);

  const addAttendance = useCallback((records: Attendance[]) => {
    setAttendance(prev => {
      // Remove existing records for the same batch/date/students, then add new
      const keys = new Set(records.map(r => `${r.batch_id}-${r.date}-${r.student_id}`));
      const filtered = prev.filter(a => !keys.has(`${a.batch_id}-${a.date}-${a.student_id}`));
      return [...filtered, ...records];
    });
  }, []);

  const addTest = useCallback((test: Test) => {
    setTests(prev => [...prev, test]);
  }, []);

  const addTestResults = useCallback((results: TestResult[]) => {
    setTestResults(prev => [...prev, ...results]);
  }, []);

  const updateTestResults = useCallback((testId: string, results: TestResult[]) => {
    setTestResults(prev => {
      const filtered = prev.filter(r => r.test_id !== testId);
      return [...filtered, ...results];
    });
  }, []);

  const addFeeTransaction = useCallback((tx: FeeTransaction) => {
    setFeeTransactions(prev => [...prev, tx]);
  }, []);

  const addMaterial = useCallback((material: Material) => {
    setMaterials(prev => [...prev, material]);
  }, []);

  const addAnnouncement = useCallback((a: Announcement) => {
    setAnnouncements(prev => [...prev, a]);
  }, []);

  const getStudentFeePaid = useCallback((studentId: string): number => {
    return feeTransactions
      .filter(f => f.student_id === studentId)
      .reduce((sum, f) => sum + f.amount, 0);
  }, [feeTransactions]);

  const addProfile = useCallback((newProfile: Profile) => {
    setProfiles(prev => [...prev, newProfile]);
  }, []);

  const removeProfile = useCallback((id: string) => {
    setProfiles(prev => prev.filter(p => p.id !== id));
  }, []);

  // ---- Load real data from Supabase if available ----
  useEffect(() => {
    async function loadUserData() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          setLoading(false);
          return;
        }

        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileData) {
          setProfile(profileData as Profile);

          const { data: instituteData } = await supabase
            .from('institutes')
            .select('*')
            .eq('id', profileData.institute_id)
            .single();

          if (instituteData) {
            setInstitute(instituteData as Institute);

            if (
              instituteData.plan === 'trial' &&
              new Date(instituteData.trial_ends_at) < new Date()
            ) {
              setShowUpgradeWall(true);
            }
          }
        }
      } catch {
        // Fall back to demo data (already set)
      } finally {
        setLoading(false);
      }
    }

    loadUserData();
  }, []);

  // Update page title on route change
  useEffect(() => {
    setPageTitle(getPageTitle(window.location.pathname));
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-bold text-[#0F172A] mb-2">
            <span className="font-medium">Coach</span><span className="font-bold text-[#1A56DB]">Stack</span>
          </h1>
          <div className="skeleton h-2 w-32 mx-auto rounded-full" />
        </div>
      </div>
    );
  }

  const contextValue: AppContextType = {
    institute, profile, profiles, batches, students, attendance,
    tests, testResults, feeTransactions, materials, announcements,
    updateInstitute, addBatch, updateBatch, archiveBatch,
    addStudent, updateStudent, addAttendance,
    addTest, addTestResults, updateTestResults,
    addFeeTransaction, addMaterial, addAnnouncement,
    getStudentFeePaid, addProfile, removeProfile
  };

  return (
    <AppContext.Provider value={contextValue}>
      {/* Upgrade Wall — non-dismissible */}
      {showUpgradeWall && <UpgradeWall instituteName={institute.name} />}

      <div className="min-h-screen bg-[#F8FAFC]">
        {/* Sidebar */}
        <Sidebar
          instituteName={institute.name}
          userName={profile.full_name || 'User'}
          userRole={profile.role}
          onLogout={handleLogout}
        />

        {/* Mobile Sidebar Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/30 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="fixed left-0 top-0 bottom-0 w-60 bg-white z-50"
              onClick={e => e.stopPropagation()}
            >
              <Sidebar
                instituteName={institute.name}
                userName={profile.full_name || 'User'}
                userRole={profile.role}
                onLogout={handleLogout}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="lg:ml-60">
          <Topbar
            pageTitle={pageTitle}
            instituteName={institute.name}
            trialEndsAt={institute.trial_ends_at}
            plan={institute.plan}
            onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            onUpgradeClick={() => router.push('/pricing')}
          />

          <main className="p-4 lg:p-6 pb-20 lg:pb-6">
            {children}
          </main>
        </div>

        {/* Mobile Bottom Nav */}
        <MobileNav />
      </div>

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '14px' },
        }}
      />
    </AppContext.Provider>
  );
}
