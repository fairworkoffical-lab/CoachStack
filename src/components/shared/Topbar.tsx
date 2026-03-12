'use client';

import { getTrialDaysLeft, getTrialStatus } from '@/lib/utils';
import { Clock, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TopbarProps {
  pageTitle: string;
  instituteName: string;
  trialEndsAt: string;
  plan: string;
  onMenuClick: () => void;
  onUpgradeClick: () => void;
}

export function Topbar({ pageTitle, instituteName, trialEndsAt, plan, onMenuClick, onUpgradeClick }: TopbarProps) {
  const daysLeft = getTrialDaysLeft(trialEndsAt);
  const trialStatus = getTrialStatus(daysLeft);

  const trialColors: Record<string, string> = {
    normal: 'bg-amber-50 text-amber-700 border-amber-200',
    warning: 'bg-amber-100 text-amber-800 border-amber-300',
    danger: 'bg-red-50 text-red-700 border-red-300',
    expired: 'bg-red-100 text-red-800 border-red-400',
  };

  return (
    <header className="topbar sticky top-0 z-20 bg-white border-b border-[#E2E8F0] h-14 flex items-center px-4 lg:px-6">
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden mr-2"
        onClick={onMenuClick}
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Page title */}
      <h2 className="text-lg font-semibold text-[#0F172A] flex-1">{pageTitle}</h2>

      {/* Institute name badge (hidden on mobile) */}
      <div className="hidden md:flex items-center px-3 py-1 bg-[#F8FAFC] rounded-full border border-[#E2E8F0] text-xs text-[#475569] mr-3">
        {instituteName}
      </div>

      {/* Trial countdown */}
      {plan === 'trial' && (
        <button
          onClick={onUpgradeClick}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${trialColors[trialStatus]} transition-colors hover:opacity-80`}
        >
          <Clock className="w-3.5 h-3.5" />
          {trialStatus === 'expired'
            ? 'Trial expired'
            : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`
          }
        </button>
      )}
    </header>
  );
}
