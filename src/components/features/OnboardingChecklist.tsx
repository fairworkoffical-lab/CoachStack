'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle, X, BookOpen, Users, CheckSquare, FileUp, IndianRupee } from 'lucide-react';
import Link from 'next/link';
import type { Batch, Student, Attendance, Material, FeeTransaction } from '@/types/database';

interface OnboardingChecklistProps {
  batches: Batch[];
  students: Student[];
  attendance: Attendance[];
  materials: Material[];
  feeTransactions: FeeTransaction[];
}

const ONBOARDING_STEPS = [
  {
    key: 'batch_created',
    label: 'Create your first batch',
    href: '/batches',
    icon: BookOpen,
  },
  {
    key: 'students_added',
    label: 'Add 5 students',
    href: '/students',
    icon: Users,
  },
  {
    key: 'attendance_marked',
    label: 'Mark attendance for the first time',
    href: '/attendance',
    icon: CheckSquare,
  },
  {
    key: 'material_uploaded',
    label: 'Upload a study material',
    href: '/materials',
    icon: FileUp,
  },
  {
    key: 'fee_recorded',
    label: 'Record a fee payment',
    href: '/fees',
    icon: IndianRupee,
  },
];

export function OnboardingChecklist({ batches, students, attendance, materials, feeTransactions }: OnboardingChecklistProps) {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('cs_onboarding_dismissed') === 'true';
    }
    return false;
  });

  // Auto-detect step completion from real data
  const completedSteps: Record<string, boolean> = {
    batch_created: batches.length > 0,
    students_added: students.length >= 5,
    attendance_marked: attendance.length > 0,
    material_uploaded: materials.length > 0,
    fee_recorded: feeTransactions.length > 0,
  };

  const completedCount = ONBOARDING_STEPS.filter(s => completedSteps[s.key]).length;
  const percentage = Math.round((completedCount / ONBOARDING_STEPS.length) * 100);

  // Dismissible after 3/5 complete, or if dismissed
  if (dismissed || completedCount >= ONBOARDING_STEPS.length) return null;

  const handleDismiss = () => {
    localStorage.setItem('cs_onboarding_dismissed', 'true');
    setDismissed(true);
  };

  return (
    <Card className="rounded-xl border border-[#E2E8F0] bg-gradient-to-r from-blue-50 to-white">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-[#0F172A]">Welcome to CoachStack! 🎉</h3>
            <p className="text-sm text-[#475569] mt-0.5">Complete setup to get started.</p>
          </div>
          {completedCount >= 3 && (
            <button onClick={handleDismiss} className="text-[#94A3B8] hover:text-[#475569]">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3 mb-4">
          <Progress value={percentage} className="flex-1 h-2" />
          <span className="text-sm font-medium text-[#475569]">{completedCount} of {ONBOARDING_STEPS.length}</span>
        </div>

        {/* Steps */}
        <div className="space-y-2">
          {ONBOARDING_STEPS.map((step) => {
            const isComplete = completedSteps[step.key];
            return (
              <div
                key={step.key}
                className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                  isComplete ? 'bg-green-50' : 'bg-white border border-[#E2E8F0]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isComplete ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#94A3B8]" />
                  )}
                  <span className={`text-sm ${isComplete ? 'text-green-700 line-through' : 'text-[#0F172A]'}`}>
                    {step.label}
                  </span>
                </div>
                {!isComplete && (
                  <Link href={step.href}>
                    <Button size="sm" variant="outline" className="text-xs h-7">
                      <step.icon className="w-3 h-3 mr-1" />
                      Go
                    </Button>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
