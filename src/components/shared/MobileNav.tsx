'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, GraduationCap, CheckSquare, FileText, MoreHorizontal } from 'lucide-react';

const MOBILE_TABS = [
  { label: 'Home', href: '/', icon: LayoutDashboard },
  { label: 'Students', href: '/students', icon: GraduationCap },
  { label: 'Attendance', href: '/attendance', icon: CheckSquare },
  { label: 'Tests', href: '/tests', icon: FileText },
  { label: 'More', href: '/settings', icon: MoreHorizontal },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="mobile-nav lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#E2E8F0] z-30 safe-area-bottom">
      <div className="flex items-center justify-around h-14">
        {MOBILE_TABS.map((tab) => {
          const isActive = pathname === tab.href || (tab.href !== '/' && pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 min-w-[56px] ${
                isActive ? 'text-[#1A56DB]' : 'text-[#94A3B8]'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
