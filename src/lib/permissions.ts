import type { Role } from '@/types/database';

export type Feature =
  | 'students.write'
  | 'attendance.write'
  | 'tests.write'
  | 'fees.read'
  | 'fees.write'
  | 'materials.write'
  | 'analytics'
  | 'staff.manage'
  | 'settings'
  | 'delete'
  | 'batches.write';

const PERMISSIONS: Record<Feature, Role[]> = {
  'students.write':   ['owner', 'admin'],
  'attendance.write': ['owner', 'admin', 'teacher'],
  'tests.write':      ['owner', 'admin', 'teacher'],
  'fees.read':        ['owner', 'admin'],
  'fees.write':       ['owner', 'admin'],
  'materials.write':  ['owner', 'admin', 'teacher'],
  'analytics':        ['owner', 'admin'],
  'staff.manage':     ['owner'],
  'settings':         ['owner'],
  'delete':           ['owner'],
  'batches.write':    ['owner', 'admin'],
};

export function canAccess(role: Role, feature: Feature): boolean {
  return PERMISSIONS[feature].includes(role);
}

// Navigation items visible per role
export function getNavItems(role: Role) {
  const allItems = [
    { label: 'Dashboard', href: '/', icon: 'LayoutDashboard', feature: null },
    { label: 'Batches', href: '/batches', icon: 'Users', feature: null },
    { label: 'Students', href: '/students', icon: 'GraduationCap', feature: null },
    { label: 'Attendance', href: '/attendance', icon: 'CheckSquare', feature: null },
    { label: 'Tests & Scores', href: '/tests', icon: 'FileText', feature: null },
    { label: 'Fees', href: '/fees', icon: 'IndianRupee', feature: 'fees.read' as Feature },
    { label: 'Materials', href: '/materials', icon: 'BookOpen', feature: null },
    { label: 'Announcements', href: '/announcements', icon: 'Megaphone', feature: null },
    { label: 'Reports', href: '/reports', icon: 'BarChart3', feature: 'analytics' as Feature },
    { label: 'Settings', href: '/settings', icon: 'Settings', feature: 'settings' as Feature },
  ];

  return allItems.filter(item => 
    item.feature === null || canAccess(role, item.feature)
  );
}
