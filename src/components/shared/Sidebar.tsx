'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, GraduationCap, CheckSquare,
  FileText, IndianRupee, BookOpen, Megaphone, BarChart3,
  Settings, LogOut, Headset
} from 'lucide-react';
import type { Role } from '@/types/database';
import { canAccess, type Feature } from '@/lib/permissions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, Users, GraduationCap, CheckSquare,
  FileText, IndianRupee, BookOpen, Megaphone, BarChart3, Settings,
};

interface NavItem {
  label: string;
  href: string;
  icon: string;
  feature: Feature | null;
  dividerAfter?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: 'LayoutDashboard', feature: null },
  { label: 'Batches', href: '/batches', icon: 'Users', feature: null },
  { label: 'Students', href: '/students', icon: 'GraduationCap', feature: null },
  { label: 'Attendance', href: '/attendance', icon: 'CheckSquare', feature: null },
  { label: 'Tests & Scores', href: '/tests', icon: 'FileText', feature: null },
  { label: 'Fees', href: '/fees', icon: 'IndianRupee', feature: 'fees.read' },
  { label: 'Materials', href: '/materials', icon: 'BookOpen', feature: null },
  { label: 'Announcements', href: '/announcements', icon: 'Megaphone', feature: null, dividerAfter: true },
  { label: 'Reports', href: '/reports', icon: 'BarChart3', feature: 'analytics' },
  { label: 'Settings', href: '/settings', icon: 'Settings', feature: 'settings' },
];

interface SidebarProps {
  instituteName: string;
  userName: string;
  userRole: Role;
  onLogout: () => void;
}

export function Sidebar({ instituteName, userName, userRole, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const [showSupport, setShowSupport] = useState(false);

  const visibleItems = NAV_ITEMS.filter(item =>
    item.feature === null || canAccess(userRole, item.feature)
  );
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSupportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    formData.append('userName', userName);
    formData.append('userRole', userRole);
    formData.append('instituteName', instituteName);

    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Failed to send support ticket');
      
      import('sonner').then(({ toast }) => toast.success('Support ticket submitted successfully!'));
      setShowSupport(false);
    } catch (err) {
      import('sonner').then(({ toast }) => toast.error('Failed to submit ticket. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <aside className="sidebar hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-60 bg-white border-r border-[#E2E8F0] z-30">
      {/* Logo + Institute Name */}
      <div className="p-4 border-b border-[#E2E8F0]">
        <Link href="/" className="block">
          <h1 className="text-lg font-bold text-[#0F172A]">
            <span className="font-medium">Coach</span><span className="font-bold text-[#1A56DB]">Stack</span>
          </h1>
          <p className="text-xs text-[#475569] truncate mt-0.5">{instituteName}</p>
        </Link>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

          return (
            <div key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1A56DB] font-semibold'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`}
              >
                {Icon && <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-[#1A56DB]' : 'text-[#94A3B8]'}`} />}
                {item.label}
              </Link>
              {item.dividerAfter && <hr className="my-2 border-[#E2E8F0]" />}
            </div>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="p-3 border-t border-[#E2E8F0]">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-[#1A56DB] flex items-center justify-center text-white text-sm font-semibold">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#0F172A] truncate">{userName}</p>
            <p className="text-xs text-[#94A3B8] capitalize">{userRole}</p>
          </div>
        </div>
        
        <button
          onClick={() => setShowSupport(true)}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-[#475569] hover:bg-blue-50 hover:text-[#1A56DB] transition-colors mt-1"
        >
          <Headset className="w-4 h-4" />
          Help & Support
        </button>

        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-[#475569] hover:bg-red-50 hover:text-red-600 transition-colors mt-1"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <Dialog open={showSupport} onOpenChange={setShowSupport}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Contact Support</DialogTitle>
          </DialogHeader>
          <form id="support-form" onSubmit={handleSupportSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>How can we help you?</Label>
              <Select name="type" required defaultValue="Feature Request">
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Feature Request">Request a Feature</SelectItem>
                  <SelectItem value="Bug Report">Report a Bug / Issue</SelectItem>
                  <SelectItem value="General Question">General Question</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                name="description"
                required
                placeholder="Please describe what you need help with..."
                className="min-h-[100px]"
              />
            </div>
            <div className="space-y-2">
              <Label>Screenshot (Optional)</Label>
              <Input type="file" name="screenshot" accept="image/*" className="text-xs" />
            </div>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSupport(false)} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" form="support-form" className="bg-[#1A56DB] hover:bg-[#1245B4] text-white" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
