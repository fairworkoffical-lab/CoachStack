'use client';

import { useState, useEffect } from 'react';
import { useApp } from './layout';
import { formatCurrency, getAttendancePercentage, formatDate } from '@/lib/utils';
import { canAccess } from '@/lib/permissions';
import { OnboardingChecklist } from '@/components/features/OnboardingChecklist';
import { Users, BookOpen, IndianRupee, CheckSquare, ArrowRight, TrendingDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function DashboardPage() {
  const { profile, students, batches, attendance, tests, testResults, feeTransactions, materials, getStudentFeePaid } = useApp();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const today = new Date().toISOString().split('T')[0];

  // --- Metrics ---
  const totalStudents = students.filter(s => s.is_active).length;
  const activeBatches = batches.filter(b => b.is_active).length;

  // Fee collection this month
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const feeThisMonth = feeTransactions
    .filter(f => f.payment_date.startsWith(thisMonth))
    .reduce((sum, f) => sum + f.amount, 0);

  // Avg attendance (last 7 days)
  const recentAttendance = attendance.filter(a => {
    const d = new Date(a.date);
    const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  });
  const presentCount = recentAttendance.filter(a => a.status === 'present').length;
  const avgAttendance = getAttendancePercentage(presentCount, recentAttendance.length);

  // Fee defaulters (up to 10)
  const defaulters = students
    .filter(s => s.is_active)
    .map(s => {
      const paid = getStudentFeePaid(s.id);
      const due = s.total_fee - paid;
      return { ...s, fee_paid: paid, fee_due: due, batch_name: batches.find(b => b.id === s.batch_id)?.name || '' };
    })
    .filter(s => s.fee_due > 0)
    .sort((a, b) => b.fee_due - a.fee_due)
    .slice(0, 10);

  // Recent tests
  const recentTests = [...tests]
    .sort((a, b) => new Date(b.test_date || '').getTime() - new Date(a.test_date || '').getTime())
    .slice(0, 3)
    .map(test => {
      const results = testResults.filter(r => r.test_id === test.id);
      const avgScore = results.length > 0
        ? Math.round(results.reduce((s, r) => s + (r.marks_obtained || 0), 0) / results.length)
        : 0;
      return { ...test, avgScore, resultsCount: results.length };
    });

  // Today's attendance status per batch
  const batchAttendanceStatus = batches.filter(b => b.is_active).map(b => {
    const marked = attendance.filter(a => a.batch_id === b.id && a.date === today).length;
    const batchStudents = students.filter(s => s.batch_id === b.id && s.is_active).length;
    return { ...b, marked, total: batchStudents, done: marked >= batchStudents && batchStudents > 0 };
  });

  const metrics = [
    { label: 'Total Students', value: totalStudents, icon: Users, color: 'text-[#1A56DB]', bg: 'bg-blue-50' },
    { label: 'Active Batches', value: activeBatches, icon: BookOpen, color: 'text-[#F97316]', bg: 'bg-orange-50' },
    { label: 'Fee Collection (Month)', value: formatCurrency(feeThisMonth), icon: IndianRupee, color: 'text-[#16A34A]', bg: 'bg-green-50' },
    { label: 'Avg Attendance', value: `${avgAttendance}%`, icon: CheckSquare, color: 'text-[#7C3AED]', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Onboarding Checklist */}
      <OnboardingChecklist 
        batches={batches}
        students={students}
        attendance={attendance}
        materials={materials}
        feeTransactions={feeTransactions}
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="label-uppercase text-xs">{m.label}</span>
              <div className={`w-8 h-8 rounded-lg ${m.bg} flex items-center justify-center`}>
                <m.icon className={`w-4 h-4 ${m.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-[#0F172A]">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fee Defaulters Widget */}
        {canAccess(profile.role, 'fees.read') && (
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col h-[400px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-[#0F172A] flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-500" /> Need Attention
              </h3>
              <Link href="/fees">
                <Button variant="ghost" size="sm" className="text-[#1A56DB] hover:text-[#1245B4] hover:bg-blue-50 text-xs px-2 h-8">
                  View All
                </Button>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-3">
              {defaulters.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-[#94A3B8]">
                  All pending fees collected! 🎉
                </div>
              ) : (
                defaulters.map((d) => (
                  <div key={d.id} className="flex justify-between items-center bg-[#F8FAFC] p-3 rounded-xl border border-[#F1F5F9] hover:border-[#1A56DB]/20 transition-colors">
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">{d.full_name}</p>
                      <p className="text-[10px] text-[#94A3B8] truncate">{d.batch_name}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-[10px] text-[#94A3B8]">Due</p>
                        <p className="text-sm font-bold text-red-600 leading-none">{formatCurrency(d.fee_due)}</p>
                      </div>
                      <Link href={`/fees`}>
                        <Button size="sm" className="h-7 text-[10px] px-2.5 bg-[#1A56DB] text-white hover:bg-[#1245B4]">
                          Pay
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Recent Tests and Today's Attendance Column */}
        <div className="flex flex-col gap-6">
          {/* Recent Tests */}
          <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm flex-1">
            <CardContent className="p-0">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] rounded-t-2xl">
                <h3 className="font-semibold text-[#0F172A]">Recent Tests</h3>
                <Link href="/tests">
                  <Button variant="ghost" size="sm" className="text-[#1A56DB] text-xs h-8">
                    View all <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
              </div>
              {recentTests.length === 0 ? (
                <div className="p-6 text-center text-sm text-[#94A3B8]">No tests yet</div>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {recentTests.map((t) => (
                    <div key={t.id} className="flex items-center justify-between px-5 py-3 hover:bg-[#F8FAFC] transition-colors">
                      <div className="flex-1 min-w-0 pr-4">
                        <p className="text-sm font-medium text-[#0F172A] truncate">{t.title}</p>
                        <p className="text-xs text-[#94A3B8]">{formatDate(t.test_date || '')}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-[#0F172A]">
                          Avg: {t.avgScore}/{t.max_marks}
                        </p>
                        <p className="text-xs text-[#94A3B8]">{t.resultsCount} submissions</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Today's Attendance */}
          <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
            <CardContent className="p-0">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] rounded-t-2xl">
                <h3 className="font-semibold text-[#0F172A]">Today&apos;s Attendance</h3>
                <Link href="/attendance">
                  <Button variant="ghost" size="sm" className="text-[#1A56DB] text-xs h-8">
                    Mark <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5">
                {batchAttendanceStatus.length === 0 ? (
                  <div className="col-span-full text-center text-sm text-[#94A3B8]">No active batches</div>
                ) : (
                  batchAttendanceStatus.map((b) => (
                    <div
                      key={b.id}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                        b.done ? 'bg-green-50 border-green-200 hover:bg-green-100' : 'bg-amber-50 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-semibold text-[#0F172A] truncate">{b.name}</p>
                        <p className="text-xs text-[#475569]">{b.marked}/{b.total} marked</p>
                      </div>
                      <Badge className={`shrink-0 ${b.done ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}>
                        {b.done ? '✅ Done' : '⏳ Pending'}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
