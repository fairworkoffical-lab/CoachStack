'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles } from 'lucide-react';

const PLANS = [
  {
    name: 'Starter',
    monthlyPrice: 499,
    annualPrice: 4990,
    students: 'Up to 75 students',
    staff: '2 staff accounts',
    support: 'Email support',
    popular: false,
  },
  {
    name: 'Growth',
    monthlyPrice: 999,
    annualPrice: 9990,
    students: 'Up to 200 students',
    staff: '10 staff accounts',
    support: 'Email support',
    popular: true,
  },
  {
    name: 'Pro',
    monthlyPrice: 1999,
    annualPrice: 19990,
    students: 'Up to 500 students',
    staff: 'Unlimited staff',
    support: 'Email + WhatsApp support',
    popular: false,
  },
  {
    name: 'Institute+',
    monthlyPrice: 3999,
    annualPrice: 39990,
    students: 'Unlimited students',
    staff: 'Unlimited staff + Priority support',
    support: 'Dedicated onboarding call',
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

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="text-lg font-bold text-[#0F172A]">
            <span className="font-medium">Coach</span><span className="font-bold text-[#1A56DB]">Stack</span>
          </a>
          <a href="/auth/login">
            <Button variant="outline" size="sm">Log in</Button>
          </a>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Trial Banner */}
        <div className="bg-[#FEF3C7] rounded-xl p-4 text-center mb-10">
          <p className="text-base font-semibold text-[#D97706]">
            🎉 28-day free trial — no credit card needed
          </p>
          <p className="text-sm text-[#92400E]">Get Growth plan features (200 students, 10 staff) free for 28 days</p>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-2">Simple, transparent pricing</h1>
          <p className="text-[#475569]">All features included in every plan. Only pay for scale.</p>
        </div>

        {/* Annual Toggle */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <span className={`text-sm ${!annual ? 'text-[#0F172A] font-medium' : 'text-[#94A3B8]'}`}>Monthly</span>
          <button
            onClick={() => setAnnual(!annual)}
            className={`relative w-12 h-6 rounded-full transition-colors ${annual ? 'bg-[#1A56DB]' : 'bg-[#E2E8F0]'}`}
          >
            <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${annual ? 'translate-x-6' : 'translate-x-0.5'}`} />
          </button>
          <span className={`text-sm ${annual ? 'text-[#0F172A] font-medium' : 'text-[#94A3B8]'}`}>
            Annual <Badge className="bg-green-100 text-green-700 text-[10px] ml-1">2 months free</Badge>
          </span>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {PLANS.map((plan) => {
            const price = annual ? Math.round(plan.annualPrice / 12) : plan.monthlyPrice;
            const billed = annual ? plan.annualPrice : plan.monthlyPrice * 12;

            return (
              <Card
                key={plan.name}
                className={`relative rounded-xl ${
                  plan.popular ? 'border-2 border-[#1A56DB] shadow-lg scale-[1.02]' : 'border border-[#E2E8F0]'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1A56DB] text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> MOST POPULAR
                  </div>
                )}
                <CardContent className="p-6 pt-8">
                  <h3 className="text-lg font-bold text-[#0F172A]">{plan.name}</h3>
                  <div className="mt-3 mb-1">
                    <span className="text-3xl font-bold text-[#0F172A]">₹{price}</span>
                    <span className="text-sm text-[#475569]">/mo</span>
                  </div>
                  {annual && (
                    <p className="text-xs text-[#94A3B8] mb-4">
                      Billed ₹{billed.toLocaleString('en-IN')}/yr
                    </p>
                  )}
                  {!annual && <p className="text-xs text-[#94A3B8] mb-4">&nbsp;</p>}

                  <div className="space-y-2 text-sm text-[#475569] mb-6">
                    <p className="font-medium text-[#0F172A]">{plan.students}</p>
                    <p>{plan.staff}</p>
                    <p>{plan.support}</p>
                  </div>

                  <a href="/auth/signup">
                    <Button
                      className={`w-full ${
                        plan.popular
                          ? 'bg-[#F97316] hover:bg-[#EA580C] text-white'
                          : 'bg-[#1A56DB] hover:bg-[#1245B4] text-white'
                      }`}
                    >
                      Start Free Trial
                    </Button>
                  </a>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* All Features */}
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-xl font-bold text-[#0F172A] mb-4">Everything included in every plan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            {FEATURES.map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm text-[#475569]">
                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                {feature}
              </div>
            ))}
          </div>
          <p className="text-sm text-[#94A3B8] mt-6">
            No feature-gating by plan — only student & staff limits. 💪
          </p>
        </div>
      </div>
    </div>
  );
}
