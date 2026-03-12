'use client';

import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, getScoreColor } from '@/lib/utils';
import type { Student, Institute, Attendance, TestResult, Test, FeeTransaction } from '@/types/database';

interface ReportCardProps {
  student: Student;
  institute: Institute;
  teacherName: string;
  dateRange: '7days' | '30days' | 'term';
  teacherRemark: string;
  attendanceRecords: Attendance[];
  testResults: TestResult[];
  tests: Test[];
  allTestResults: TestResult[];
  feeTransactions: FeeTransaction[];
}

export function ReportCard({
  student,
  institute,
  teacherName,
  dateRange,
  teacherRemark,
  attendanceRecords,
  testResults,
  tests,
  allTestResults,
  feeTransactions
}: ReportCardProps) {
  
  // Attendance stats
  const presentDays = attendanceRecords.filter(a => a.status === 'present').length;
  const absentDays = attendanceRecords.filter(a => a.status === 'absent').length;
  const lateDays = attendanceRecords.filter(a => a.status === 'late').length;
  const totalDays = attendanceRecords.length;
  const attendancePct = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

  // Fee stats
  const feePaid = feeTransactions.reduce((sum, f) => sum + f.amount, 0);
  const feeDue = Math.max(0, student.total_fee - feePaid);
  const feeStatus = feeDue === 0 ? 'Paid' : feePaid === 0 ? 'Pending' : 'Partial';

  // Chart data
  const chartData = [...testResults]
    .sort((a, b) => {
      const ta = tests.find(t => t.id === a.test_id);
      const tb = tests.find(t => t.id === b.test_id);
      return new Date(ta?.test_date || '').getTime() - new Date(tb?.test_date || '').getTime();
    })
    .map(r => {
      const t = tests.find(t2 => t2.id === r.test_id);
      if (!t) return null;
      return {
        name: t.title.substring(0, 10) + (t.title.length > 10 ? '...' : ''),
        date: formatDate(t.test_date || t.created_at),
        score: Math.round(((r.marks_obtained || 0) / t.max_marks) * 100)
      };
    })
    .filter(Boolean);

  function getRank(testId: string): number {
    const allForTest = allTestResults.filter(r => r.test_id === testId);
    const myScore = allForTest.find(r => r.student_id === student.id)?.marks_obtained ?? 0;
    return allForTest.filter(r => (r.marks_obtained ?? 0) > myScore).length + 1;
  }

  const rangeLabels = {
    '7days': 'Last 7 Days',
    '30days': 'Last 30 Days',
    'term': 'This Term'
  };

  return (
    <div className="report-card font-sans bg-white border border-[#E2E8F0] rounded-xl overflow-hidden mt-6">
      {/* 1. HEADER */}
      <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] p-6 text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">{institute.name}</h1>
        <p className="text-[#475569] mt-1 font-medium">Student Progress Report</p>
        <p className="text-xs text-[#94A3B8] mt-2">{rangeLabels[dateRange]} • Generated {formatDate(new Date().toISOString())}</p>
      </div>

      <div className="p-6 space-y-6">
        {/* 2. STUDENT INFO */}
        <div className="grid grid-cols-3 gap-4 pb-4 border-b border-[#F1F5F9]">
          <div>
            <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-semibold">Student Name</p>
            <p className="text-sm font-bold text-[#0F172A] mt-1">{student.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-semibold">Parent Name</p>
            <p className="text-sm font-medium text-[#475569] mt-1">{student.parent_name || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-semibold">Enrollment Date</p>
            <p className="text-sm font-medium text-[#475569] mt-1">{formatDate(student.enrollment_date)}</p>
          </div>
        </div>

        {/* 3. ATTENDANCE SUMMARY */}
        <div>
          <h3 className="text-sm font-bold text-[#0F172A] mb-3 relative inline-block">
            Attendance Overview
            <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-[#1A56DB]"></span>
          </h3>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-[#475569]">Overall Attendance</span>
            <span className={`text-sm font-bold ${attendancePct >= 75 ? 'text-green-600' : attendancePct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{attendancePct}% ({presentDays}/{totalDays} days)</span>
          </div>
          <div className="h-2 w-full bg-[#E2E8F0] rounded-full overflow-hidden mb-3">
            <div 
              className={`h-full ${attendancePct >= 75 ? 'bg-green-500' : attendancePct >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} 
              style={{ width: `${attendancePct}%` }} 
            />
          </div>
          <div className="flex gap-3">
            <Badge variant="outline" className="text-xs font-normal border-green-200 bg-green-50 text-green-700">Present: {presentDays}</Badge>
            <Badge variant="outline" className="text-xs font-normal border-amber-200 bg-amber-50 text-amber-700">Late: {lateDays}</Badge>
            <Badge variant="outline" className="text-xs font-normal border-red-200 bg-red-50 text-red-700">Absent: {absentDays}</Badge>
          </div>
        </div>

        {/* 4. TEST PERFORMANCE TABLE */}
        <div>
          <h3 className="text-sm font-bold text-[#0F172A] mb-3 relative inline-block">
            Test Performance
            <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-[#1A56DB]"></span>
          </h3>
          {testResults.length === 0 ? (
            <p className="text-sm text-[#94A3B8] italic border rounded-lg p-4 text-center bg-[#F8FAFC]">No tests in this period.</p>
          ) : (
            <table className="w-full text-sm border border-[#E2E8F0] rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-left text-[#475569]">
                  <th className="p-2 font-semibold">Test Name</th>
                  <th className="p-2 font-semibold">Date</th>
                  <th className="p-2 font-semibold text-center">Marks</th>
                  <th className="p-2 font-semibold text-center">%</th>
                  <th className="p-2 font-semibold text-center">Rank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {testResults.map(r => {
                  const t = tests.find(t2 => t2.id === r.test_id);
                  if (!t) return null;
                  const pct = Math.round(((r.marks_obtained || 0) / t.max_marks) * 100);
                  const rank = getRank(t.id);
                  return (
                    <tr key={r.id}>
                      <td className="p-2 font-medium text-[#0F172A]">{t.title}</td>
                      <td className="p-2 text-[#475569] text-xs">{t.test_date ? formatDate(t.test_date) : '—'}</td>
                      <td className="p-2 text-center text-[#475569]">{r.marks_obtained}/{t.max_marks}</td>
                      <td className={`p-2 text-center font-bold ${getScoreColor(pct).replace('bg-', 'text-').replace('-50', '-600')}`}>{pct}%</td>
                      <td className="p-2 text-center font-medium text-[#0F172A]">#{rank}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* 5. PERFORMANCE CHART */}
        {chartData.length >= 2 && (
          <div>
            <h3 className="text-sm font-bold text-[#0F172A] mb-3 relative inline-block">
              Progress Trend
              <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-[#1A56DB]"></span>
            </h3>
            <div className="h-48 border border-[#E2E8F0] rounded-lg p-4 bg-[#F8FAFC] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData as any}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis domain={[0, 100]} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    labelStyle={{ color: '#0F172A', fontWeight: 'bold', fontSize: '12px' }}
                    itemStyle={{ color: '#1A56DB', fontSize: '12px' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#1A56DB" strokeWidth={3} dot={{ r: 4, fill: '#1A56DB' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* 6. FEE STATUS */}
        <div>
          <h3 className="text-sm font-bold text-[#0F172A] mb-3 relative inline-block">
            Fee Status
            <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-[#1A56DB]"></span>
          </h3>
          <div className="flex items-center gap-6 p-4 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC]">
            <div className="flex-1">
              <p className="text-xs text-[#94A3B8]">Total Fee</p>
              <p className="text-lg font-bold text-[#0F172A]">{formatCurrency(student.total_fee)}</p>
            </div>
            <div className="flex-1">
              <p className="text-xs text-[#94A3B8]">Paid</p>
              <p className="text-lg font-bold text-green-600">{formatCurrency(feePaid)}</p>
            </div>
            <div className="flex-1 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#94A3B8]">Due Amount</p>
                <p className={`text-lg font-bold ${feeDue > 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(feeDue)}</p>
              </div>
              <Badge variant="outline" className={feeStatus === 'Paid' ? 'bg-green-50 text-green-700 border-green-200' : feeStatus === 'Partial' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200'}>
                {feeStatus}
              </Badge>
            </div>
          </div>
        </div>

        {/* 7. TEACHER REMARK */}
        {teacherRemark && (
          <div>
            <p className="text-xs font-bold text-[#0F172A] mb-2 uppercase tracking-wider">Teacher's Remarks:</p>
            <div className="p-3 bg-[#F1F5F9] rounded-lg border border-[#E2E8F0] text-sm text-[#475569] italic">
              "{teacherRemark}"
            </div>
          </div>
        )}
      </div>

      {/* 8. FOOTER */}
      <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] p-4 text-center flex items-center justify-between px-6">
        <p className="text-xs font-medium text-[#0F172A]">{institute.name}{institute.city ? `, ${institute.city}` : ''}</p>
        <p className="text-[10px] text-[#94A3B8]">Generated by CoachStack</p>
      </div>
    </div>
  );
}
