'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShieldAlert, Check } from 'lucide-react';

interface UpgradeWallProps {
  instituteName: string;
}

const PLANS = [
  {
    name: 'Starter',
    price: '₹499',
    annual: '₹4,990/yr',
    annualSaving: 'Save ₹998',
    students: 'Up to 75 students',
    staff: '2 staff accounts',
    popular: false,
  },
  {
    name: 'Growth',
    price: '₹999',
    annual: '₹9,990/yr',
    annualSaving: 'Save ₹1,998',
    students: 'Up to 200 students',
    staff: '10 staff accounts',
    popular: true,
  },
  {
    name: 'Pro',
    price: '₹1,999',
    annual: '₹19,990/yr',
    annualSaving: 'Save ₹3,998',
    students: 'Up to 500 students',
    staff: 'Unlimited staff',
    popular: false,
  },
  {
    name: 'Institute+',
    price: '₹3,999',
    annual: '₹39,990/yr',
    annualSaving: 'Save ₹7,998',
    students: 'Unlimited students',
    staff: 'Unlimited staff + Priority support',
    popular: false,
  },
];

const FEATURES = [
  'Batch management',
  'Student profiles',
  'Attendance (mark + reports)',
  'Test scores + leaderboard',
  'Fee tracking + defaulters list',
  'WhatsApp parent report card',
  'Study material library',
  'Announcements',
  'Analytics dashboard',
  'Unlimited data storage',
];

export function UpgradeWall({ instituteName }: UpgradeWallProps) {
  // Trap Escape key and lock body scroll
  useEffect(() => {
    const trapEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', trapEscape, true);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', trapEscape, true);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="max-w-4xl w-full py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] mb-2">Your free trial has ended</h1>
          <p className="text-[#475569]">
            Your data at <strong>{instituteName}</strong> is safe. Upgrade to continue managing your institute.
          </p>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              className={`relative rounded-xl ${
                plan.popular ? 'border-2 border-[#1A56DB] shadow-md' : 'border border-[#E2E8F0]'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1A56DB] text-white text-xs font-semibold px-3 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}
              <CardContent className="p-5 pt-6">
                <h3 className="text-lg font-bold text-[#0F172A]">{plan.name}</h3>
                <div className="mt-2 mb-4">
                  <span className="text-2xl font-bold text-[#0F172A]">{plan.price}</span>
                  <span className="text-sm text-[#475569]">/mo</span>
                </div>
                <div className="space-y-2 text-sm text-[#475569] mb-4">
                  <p>{plan.students}</p>
                  <p>{plan.staff}</p>
                </div>
                <Button
                  className={`w-full ${
                    plan.popular
                      ? 'bg-[#F97316] hover:bg-[#EA580C] text-white'
                      : 'bg-[#1A56DB] hover:bg-[#1245B4] text-white'
                  }`}
                >
                  Upgrade Now
                </Button>
                <p className="text-xs text-center text-[#94A3B8] mt-2">{plan.annual} ({plan.annualSaving})</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* All features included */}
        <div className="text-center mb-4">
          <p className="text-sm font-semibold text-[#0F172A] mb-3">All features included in every plan:</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {FEATURES.map((feature) => (
              <span key={feature} className="flex items-center gap-1 text-sm text-[#475569]">
                <Check className="w-3.5 h-3.5 text-green-500" />
                {feature}
              </span>
            ))}
          </div>
        </div>

        {/* Support */}
        <div className="text-center text-sm text-[#475569]">
          Questions? WhatsApp us: <strong>+91-XXXXXXXXXX</strong>
        </div>
      </div>
    </div>
  );
}
