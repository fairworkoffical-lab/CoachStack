'use client';

import { use } from 'react';
import Link from 'next/link';
import { useApp } from '../../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, CheckSquare, FileText, BookOpen, ArrowLeft } from 'lucide-react';
import { formatDate, getFeeStatus, getFeeStatusLabel, formatCurrency } from '@/lib/utils';

export default function BatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { batches, students, profiles, attendance, tests, testResults, materials, feeTransactions } = useApp();

  const batch = batches.find(b => b.id === id);
  if (!batch) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2">
        <p className="text-[#94A3B8]">Batch not found.</p>
        <Link href="/batches"><Button variant="outline" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Batches</Button></Link>
      </div>
    );
  }

  const teacherName = profiles.find(p => p.id === batch.teacher_id)?.full_name || 'Unassigned';
  const batchStudents = students.filter(s => s.batch_id === batch.id && s.is_active);
  const batchTests = tests.filter(t => t.batch_id === batch.id);
  const batchMaterials = materials.filter(m => m.batch_id === batch.id || m.batch_id === null);
  const batchAttendance = attendance.filter(a => a.batch_id === batch.id);

  // Attendance by date
  const attendanceDates = [...new Set(batchAttendance.map(a => a.date))].sort().reverse();

  return (
    <>
      <div className="mb-4">
        <Link href="/batches" className="text-sm text-[#1A56DB] hover:underline flex items-center gap-1 mb-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Batches
        </Link>
      </div>

      <PageHeader title={batch.name} description={`${batch.subject || 'General'} • ${teacherName}`}>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{batch.schedule || 'No schedule'}</Badge>
          <Badge className="bg-blue-50 text-[#1A56DB]">{batchStudents.length} / {batch.max_students} students</Badge>
        </div>
      </PageHeader>

      <Tabs defaultValue="students" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="students"><Users className="w-4 h-4 mr-1.5" /> Students</TabsTrigger>
          <TabsTrigger value="attendance"><CheckSquare className="w-4 h-4 mr-1.5" /> Attendance</TabsTrigger>
          <TabsTrigger value="tests"><FileText className="w-4 h-4 mr-1.5" /> Tests</TabsTrigger>
          <TabsTrigger value="materials"><BookOpen className="w-4 h-4 mr-1.5" /> Materials</TabsTrigger>
        </TabsList>

        {/* STUDENTS TAB */}
        <TabsContent value="students">
          {batchStudents.length === 0 ? (
            <div className="text-center py-12 text-[#94A3B8]">No students in this batch yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-[#E2E8F0] text-left text-[#475569]">
                  <th className="p-3 font-medium">Student</th>
                  <th className="p-3 font-medium">Enrolled</th>
                  <th className="p-3 font-medium">Fee Status</th>
                  <th className="p-3 font-medium">Attendance</th>
                </tr></thead>
                <tbody>
                  {batchStudents.map(s => {
                    const paid = feeTransactions.filter(f => f.student_id === s.id).reduce((sum, f) => sum + f.amount, 0);
                    const status = getFeeStatus(s.total_fee, paid);
                    const studentAtt = batchAttendance.filter(a => a.student_id === s.id);
                    const presentPct = studentAtt.length > 0 ? Math.round((studentAtt.filter(a => a.status === 'present').length / studentAtt.length) * 100) : 0;

                    return (
                      <tr key={s.id} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC]">
                        <td className="p-3">
                          <Link href={`/students/${s.id}`} className="text-[#0F172A] font-medium hover:text-[#1A56DB]">{s.full_name}</Link>
                        </td>
                        <td className="p-3 text-[#475569]">{formatDate(s.enrollment_date)}</td>
                        <td className="p-3">
                          <Badge variant="outline" className={status === 'paid' ? 'bg-green-50 text-green-700' : status === 'partial' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}>
                            {getFeeStatusLabel(status)}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <span className={`font-medium ${presentPct >= 75 ? 'text-green-600' : presentPct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                            {presentPct}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* ATTENDANCE TAB */}
        <TabsContent value="attendance">
          {attendanceDates.length === 0 ? (
            <div className="text-center py-12 text-[#94A3B8]">No attendance records yet.</div>
          ) : (
            <div className="space-y-1">
              <div className="mb-3">
                <Link href={`/attendance?batch=${batch.id}`}>
                  <Button size="sm" className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
                    <CheckSquare className="w-4 h-4 mr-1" /> Mark Attendance
                  </Button>
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[#E2E8F0] text-left text-[#475569]">
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Present</th>
                    <th className="p-3 font-medium">Absent</th>
                    <th className="p-3 font-medium">Late</th>
                    <th className="p-3 font-medium">%</th>
                  </tr></thead>
                  <tbody>
                    {attendanceDates.slice(0, 30).map(date => {
                      const dayRecords = batchAttendance.filter(a => a.date === date);
                      const present = dayRecords.filter(a => a.status === 'present').length;
                      const absent = dayRecords.filter(a => a.status === 'absent').length;
                      const late = dayRecords.filter(a => a.status === 'late').length;
                      const pct = Math.round((present / dayRecords.length) * 100);
                      return (
                        <tr key={date} className="border-b border-[#F1F5F9]">
                          <td className="p-3 text-[#0F172A]">{formatDate(date)}</td>
                          <td className="p-3 text-green-600">{present}</td>
                          <td className="p-3 text-red-600">{absent}</td>
                          <td className="p-3 text-amber-600">{late}</td>
                          <td className="p-3 font-medium">{pct}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>

        {/* TESTS TAB */}
        <TabsContent value="tests">
          {batchTests.length === 0 ? (
            <div className="text-center py-12 text-[#94A3B8]">No tests created for this batch yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-[#E2E8F0] text-left text-[#475569]">
                  <th className="p-3 font-medium">Test</th>
                  <th className="p-3 font-medium">Date</th>
                  <th className="p-3 font-medium">Max Marks</th>
                  <th className="p-3 font-medium">Avg Score</th>
                  <th className="p-3 font-medium">Scored</th>
                </tr></thead>
                <tbody>
                  {batchTests.map(t => {
                    const results = testResults.filter(r => r.test_id === t.id);
                    const avg = results.length ? Math.round(results.reduce((s, r) => s + (r.marks_obtained || 0), 0) / results.length) : 0;
                    return (
                      <tr key={t.id} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC]">
                        <td className="p-3">
                          <Link href={`/tests/${t.id}`} className="text-[#0F172A] font-medium hover:text-[#1A56DB]">{t.title}</Link>
                        </td>
                        <td className="p-3 text-[#475569]">{t.test_date ? formatDate(t.test_date) : '—'}</td>
                        <td className="p-3 text-[#475569]">{t.max_marks}</td>
                        <td className="p-3 font-medium">{avg}/{t.max_marks}</td>
                        <td className="p-3 text-[#475569]">{results.length}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* MATERIALS TAB */}
        <TabsContent value="materials">
          {batchMaterials.length === 0 ? (
            <div className="text-center py-12 text-[#94A3B8]">No materials uploaded yet.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {batchMaterials.map(m => (
                <div key={m.id} className="stat-card hover:shadow-md transition-shadow cursor-pointer" onClick={() => m.file_url && window.open(m.file_url, '_blank')}>
                  <h4 className="text-sm font-semibold text-[#0F172A]">{m.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    {m.subject && <Badge variant="outline" className="text-[10px]">{m.subject}</Badge>}
                    <span className="text-xs text-[#94A3B8]">{formatDate(m.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
