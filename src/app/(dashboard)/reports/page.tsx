'use client';

import { useApp } from '../layout';
import { canAccess } from '@/lib/permissions';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, getAttendancePercentage } from '@/lib/utils';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function ReportsPage() {
  const { profile, students, batches, attendance, tests, testResults, feeTransactions, profiles: allProfiles } = useApp();

  if (!canAccess(profile.role, 'analytics')) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[#94A3B8]">Reports are only available for owners and admins.</p>
      </div>
    );
  }

  const now = new Date();

  // 1. Dynamic Revenue by Month (Last 6 months)
  const revenueData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const monthStr = d.toISOString().split('T')[0].substring(0, 7); // YYYY-MM
    const monthLabel = d.toLocaleString('default', { month: 'short' });
    
    const amount = feeTransactions
      .filter(f => f.payment_date.startsWith(monthStr))
      .reduce((sum, f) => sum + f.amount, 0);
      
    return { month: monthLabel, amount };
  });

  // 2. Batch performance
  const batchPerformance = batches.filter(b => b.is_active).map(b => {
    const batchTests = tests.filter(t => t.batch_id === b.id);
    const allResults = batchTests.flatMap(t => testResults.filter(r => r.test_id === t.id));
    const avgScore = allResults.length
      ? Math.round(allResults.reduce((s, r) => s + (r.marks_obtained || 0), 0) / allResults.length)
      : 0;
    return { name: b.name.length > 15 ? b.name.substring(0, 15) + '...' : b.name, avg: avgScore };
  });

  // 3. Dynamic Weekly Attendance Trends (Last 12 weeks)
  const attendanceTrends = Array.from({ length: 12 }, (_, i) => {
    const weeksAgo = 11 - i;
    const endOfWeek = new Date(now.getTime() - (weeksAgo * 7 * 24 * 60 * 60 * 1000));
    const startOfWeek = new Date(endOfWeek.getTime() - (7 * 24 * 60 * 60 * 1000));
    
    // Filter attendance records falling in this week
    const weekRecords = attendance.filter(a => {
      const d = new Date(a.date);
      return d >= startOfWeek && d <= endOfWeek;
    });
    
    const present = weekRecords.filter(a => a.status === 'present').length;
    const total = weekRecords.length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    
    return {
      week: `W${weeksAgo === 0 ? ' (Current)' : `-${weeksAgo}`}`,
      percentage
    };
  });

  // 4. Student Retention / Activation Status
  const activeCount = students.filter(s => s.is_active).length;
  const inactiveCount = students.filter(s => !s.is_active).length;
  const retentionData = [
    { name: 'Active', value: activeCount, color: '#16A34A' },
    { name: 'Inactive/Dropped', value: inactiveCount, color: '#EF4444' }
  ];

  // 5. Teacher activity
  const teacherActivity = allProfiles.filter(p => p.role === 'teacher').map(t => {
    const attendanceMarked = attendance.filter(a => a.marked_by === t.id).length;
    const testsCreated = tests.filter(test => test.created_by === t.id).length;
    return { name: t.full_name || 'Unknown', attendance: attendanceMarked, tests: testsCreated };
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" description="Track your institute's performance and trends" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Report */}
        <Card className="rounded-xl border border-[#E2E8F0] shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-semibold text-[#0F172A] mb-4">Fee Collection (Last 6 Months)</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                  <Tooltip cursor={{ fill: '#F1F5F9' }} formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="amount" fill="#1A56DB" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Batch Performance */}
        <Card className="rounded-xl border border-[#E2E8F0] shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-semibold text-[#0F172A] mb-4">Average Test Score by Batch</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={batchPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip cursor={{ fill: '#F1F5F9' }} formatter={(value) => `${value}%`} />
                  <Bar dataKey="avg" fill="#F97316" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Trends */}
        <Card className="rounded-xl border border-[#E2E8F0] shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-semibold text-[#0F172A] mb-4">Attendance Trend (Last 12 Weeks)</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Line type="monotone" dataKey="percentage" stroke="#16A34A" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Retention / Activity */}
        <div className="space-y-6 flex flex-col">
          <Card className="rounded-xl border border-[#E2E8F0] shadow-sm flex-1">
            <CardContent className="p-5 flex flex-col h-full">
              <h3 className="font-semibold text-[#0F172A] mb-4">Student Retention</h3>
              <div className="flex-1 flex items-center justify-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={retentionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {retentionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
