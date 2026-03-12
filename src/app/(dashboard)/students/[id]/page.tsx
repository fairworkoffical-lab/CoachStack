'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useApp } from '../../layout';
import { canAccess } from '@/lib/permissions';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, CheckSquare, FileText, IndianRupee, FolderOpen, Send } from 'lucide-react';
import { formatDate, formatCurrency, getFeeStatus, getFeeStatusLabel, getAttendancePercentage, getScoreColor, getAttendanceColor } from '@/lib/utils';
import { copyToClipboard } from '@/lib/utils';
import { toast } from 'sonner';
import { ReportCard } from '@/components/features/ReportCard';

export default function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const app = useApp();
  const { students, batches, attendance, tests, testResults, feeTransactions, profiles, profile, institute } = app;
  const [showReportCard, setShowReportCard] = useState(false);
  const [reportDateRange, setReportDateRange] = useState<'7days' | '30days' | 'term'>('30days');
  const [teacherRemark, setTeacherRemark] = useState('');

  const student = students.find(s => s.id === id);
  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2">
        <p className="text-[#94A3B8]">Student not found.</p>
        <Link href="/students"><Button variant="outline" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Students</Button></Link>
      </div>
    );
  }

  const batch = batches.find(b => b.id === student.batch_id);
  const teacherProfile = batch ? profiles.find(p => p.id === batch.teacher_id) : null;

  // Computed metrics
  const studentAttendance = attendance.filter(a => a.student_id === student.id);
  const presentDays = studentAttendance.filter(a => a.status === 'present').length;
  const totalDays = studentAttendance.length;
  const attendancePct = getAttendancePercentage(presentDays, totalDays);

  const studentResults = testResults.filter(r => r.student_id === student.id);
  const avgScore = studentResults.length
    ? Math.round(studentResults.reduce((sum, r) => {
        const t = tests.find(t => t.id === r.test_id);
        return sum + ((r.marks_obtained || 0) / (t?.max_marks || 100)) * 100;
      }, 0) / studentResults.length)
    : 0;

  const feePaid = feeTransactions.filter(f => f.student_id === student.id).reduce((sum, f) => sum + f.amount, 0);
  const feeDue = Math.max(0, student.total_fee - feePaid);
  const feeStatus = getFeeStatus(student.total_fee, feePaid);

  // Rank calculation
  function getRank(testId: string, studentId: string): number {
    const allResults = testResults.filter(r => r.test_id === testId);
    const myScore = allResults.find(r => r.student_id === studentId)?.marks_obtained ?? 0;
    return allResults.filter(r => (r.marks_obtained ?? 0) > myScore).length + 1;
  }

  // Report card data filtering
  const getFilteredData = (range: '7days' | '30days' | 'term') => {
    const now = new Date();
    const days = range === '7days' ? 7 : range === '30days' ? 30 : 90;
    const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    return {
      attendance: studentAttendance.filter(a => new Date(a.date) >= since),
      results: studentResults.filter(r => {
        const t = tests.find(t2 => t2.id === r.test_id);
        return t && new Date(t.created_at) >= since;
      }),
    };
  };

  const handleWhatsAppCopy = () => {
    const filtered = getFilteredData(reportDateRange);
    const testLines = filtered.results.map(r => {
      const t = tests.find(t2 => t2.id === r.test_id);
      const rank = getRank(r.test_id, student.id);
      return `    • ${t?.title}: ${r.marks_obtained}/${t?.max_marks} (Rank ${rank})`;
    }).join('\n');

    const filteredPresent = filtered.attendance.filter(a => a.status === 'present').length;
    const filteredTotal = filtered.attendance.length;
    const pct = filteredTotal > 0 ? Math.round((filteredPresent / filteredTotal) * 100) : 0;

    const msg = `📊 *Progress Report - ${student.full_name}*\n🏫 ${institute.name}\n\n📅 Attendance: ${pct}% (${filteredPresent}/${filteredTotal} days)\n📝 Tests:\n${testLines || '    No tests in this period'}\n💰 Fees: ${formatCurrency(feePaid)} paid${feeDue > 0 ? `, ${formatCurrency(feeDue)} pending` : ''}\n\n— ${teacherProfile?.full_name || profile.full_name}, CoachStack`;

    copyToClipboard(msg);
    toast.success('Copied to clipboard ✅');
  };

  const studentFees = feeTransactions.filter(f => f.student_id === student.id).sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());

  return (
    <>
      <div className="mb-4">
        <Link href="/students" className="text-sm text-[#1A56DB] hover:underline flex items-center gap-1 mb-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Students
        </Link>
      </div>

      {/* Header Card */}
      <div className="stat-card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">{student.full_name}</h2>
            <div className="flex items-center gap-2 mt-1">
              {batch && <Badge className="bg-blue-50 text-[#1A56DB]">{batch.name}</Badge>}
              <span className="text-xs text-[#94A3B8]">Enrolled {formatDate(student.enrollment_date)}</span>
            </div>
            <div className="text-sm text-[#475569] mt-2 space-y-0.5">
              {student.parent_name && <p>Parent: {student.parent_name}</p>}
              {student.parent_phone && <p>Phone: {student.parent_phone}</p>}
              {student.parent_email && <p>Email: {student.parent_email}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            {canAccess(profile.role, 'analytics') && (
              <>
                <Button variant="outline" size="sm" onClick={handleWhatsAppCopy}>
                  <Send className="w-4 h-4 mr-1" /> WhatsApp Report
                </Button>
                <Button size="sm" className="bg-[#1A56DB] hover:bg-[#1245B4] text-white" onClick={() => setShowReportCard(true)}>
                  Generate Report Card
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="rounded-xl border border-[#E2E8F0]">
          <CardContent className="p-4">
            <p className="text-xs text-[#94A3B8]">Attendance</p>
            <p className={`text-2xl font-bold ${getAttendanceColor(attendancePct)}`}>{attendancePct}%</p>
            <p className="text-xs text-[#94A3B8]">{presentDays}/{totalDays} days</p>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-[#E2E8F0]">
          <CardContent className="p-4">
            <p className="text-xs text-[#94A3B8]">Avg Score</p>
            <p className="text-2xl font-bold text-[#0F172A]">{avgScore}%</p>
            <p className="text-xs text-[#94A3B8]">{studentResults.length} tests</p>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-[#E2E8F0]">
          <CardContent className="p-4">
            <p className="text-xs text-[#94A3B8]">Total Fee</p>
            <p className="text-2xl font-bold text-[#0F172A]">{formatCurrency(student.total_fee)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-[#E2E8F0]">
          <CardContent className="p-4">
            <p className="text-xs text-[#94A3B8]">Amount Due</p>
            <p className={`text-2xl font-bold ${feeDue > 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(feeDue)}</p>
            <Badge variant="outline" className={`text-[10px] mt-1 ${feeStatus === 'paid' ? 'bg-green-50 text-green-700' : feeStatus === 'partial' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
              {getFeeStatusLabel(feeStatus)}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="attendance" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="attendance"><CheckSquare className="w-4 h-4 mr-1.5" /> Attendance</TabsTrigger>
          <TabsTrigger value="tests"><FileText className="w-4 h-4 mr-1.5" /> Test Scores</TabsTrigger>
          <TabsTrigger value="fees"><IndianRupee className="w-4 h-4 mr-1.5" /> Fee History</TabsTrigger>
          <TabsTrigger value="documents"><FolderOpen className="w-4 h-4 mr-1.5" /> Documents</TabsTrigger>
        </TabsList>

        {/* ATTENDANCE TAB */}
        <TabsContent value="attendance">
          {studentAttendance.length === 0 ? (
            <div className="text-center py-12 text-[#94A3B8]">No attendance records yet.</div>
          ) : (
            <>
              <div className="flex gap-4 mb-4">
                <Badge className="bg-green-50 text-green-700">Present: {studentAttendance.filter(a => a.status === 'present').length} ({Math.round((studentAttendance.filter(a => a.status === 'present').length / studentAttendance.length) * 100)}%)</Badge>
                <Badge className="bg-red-50 text-red-700">Absent: {studentAttendance.filter(a => a.status === 'absent').length} ({Math.round((studentAttendance.filter(a => a.status === 'absent').length / studentAttendance.length) * 100)}%)</Badge>
                <Badge className="bg-amber-50 text-amber-700">Late: {studentAttendance.filter(a => a.status === 'late').length} ({Math.round((studentAttendance.filter(a => a.status === 'late').length / studentAttendance.length) * 100)}%)</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[#E2E8F0] text-left text-[#475569]">
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Batch</th>
                    <th className="p-3 font-medium">Status</th>
                  </tr></thead>
                  <tbody>
                    {studentAttendance.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(a => (
                      <tr key={a.id} className="border-b border-[#F1F5F9]">
                        <td className="p-3 text-[#0F172A]">{formatDate(a.date)}</td>
                        <td className="p-3 text-[#475569]">{batches.find(b => b.id === a.batch_id)?.name || '—'}</td>
                        <td className="p-3">
                          <Badge variant="outline" className={a.status === 'present' ? 'bg-green-50 text-green-700' : a.status === 'late' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}>
                            {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </TabsContent>

        {/* TESTS TAB */}
        <TabsContent value="tests">
          {studentResults.length === 0 ? (
            <div className="text-center py-12 text-[#94A3B8]">No test scores yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-[#E2E8F0] text-left text-[#475569]">
                  <th className="p-3 font-medium">Test</th>
                  <th className="p-3 font-medium">Date</th>
                  <th className="p-3 font-medium">Subject</th>
                  <th className="p-3 font-medium">Marks</th>
                  <th className="p-3 font-medium">%</th>
                  <th className="p-3 font-medium">Rank</th>
                </tr></thead>
                <tbody>
                  {studentResults.map(r => {
                    const t = tests.find(t2 => t2.id === r.test_id);
                    if (!t) return null;
                    const pct = Math.round(((r.marks_obtained || 0) / t.max_marks) * 100);
                    const rank = getRank(r.test_id, student.id);
                    const totalInTest = testResults.filter(x => x.test_id === r.test_id).length;
                    const colorClass = getScoreColor(pct);
                    return (
                      <tr key={r.id} className={`border-b border-[#F1F5F9] ${colorClass}`}>
                        <td className="p-3 font-medium">{t.title}</td>
                        <td className="p-3">{t.test_date ? formatDate(t.test_date) : '—'}</td>
                        <td className="p-3">{t.subject || '—'}</td>
                        <td className="p-3 font-medium">{r.marks_obtained}/{t.max_marks}</td>
                        <td className="p-3 font-medium">{pct}%</td>
                        <td className="p-3 font-medium">#{rank} of {totalInTest}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* FEES TAB */}
        <TabsContent value="fees">
          {studentFees.length === 0 ? (
            <div className="text-center py-12 text-[#94A3B8]">No fee payments recorded yet.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[#E2E8F0] text-left text-[#475569]">
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Amount</th>
                    <th className="p-3 font-medium">Method</th>
                    <th className="p-3 font-medium">Reference</th>
                  </tr></thead>
                  <tbody>
                    {studentFees.map(f => (
                      <tr key={f.id} className="border-b border-[#F1F5F9]">
                        <td className="p-3 text-[#0F172A]">{formatDate(f.payment_date)}</td>
                        <td className="p-3 font-medium text-green-600">{formatCurrency(f.amount)}</td>
                        <td className="p-3 text-[#475569] capitalize">{f.payment_method?.replace('_', ' ') || '—'}</td>
                        <td className="p-3 text-[#94A3B8]">{f.reference_id || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 text-sm text-[#475569]">
                Paid {formatCurrency(feePaid)} of {formatCurrency(student.total_fee)} total
              </div>
            </>
          )}
        </TabsContent>

        {/* DOCUMENTS TAB */}
        <TabsContent value="documents">
          <div className="text-center py-12 text-[#94A3B8]">
            <FolderOpen className="w-8 h-8 mx-auto mb-2 text-[#94A3B8]" />
            Document uploads coming soon.
          </div>
        </TabsContent>
      </Tabs>

      {/* Report Card Sheet */}
      <Sheet open={showReportCard} onOpenChange={setShowReportCard}>
        <SheetContent className="w-full sm:max-w-2xl flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]">
            <SheetTitle>Generate Report Card</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
              <Label>Date Range</Label>
              <Select value={reportDateRange} onValueChange={(v) => setReportDateRange(v as '7days' | '30days' | 'term')}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="term">This term (3 months)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Teacher Remark (optional)</Label>
              <Textarea value={teacherRemark} onChange={e => setTeacherRemark(e.target.value)} maxLength={300} placeholder="Great progress this month!" className="mt-1" />
              <p className="text-xs text-[#94A3B8] mt-1">{teacherRemark.length}/300</p>
            </div>

            <ReportCard
              student={student}
              institute={institute}
              teacherName={teacherProfile?.full_name || profile.full_name || 'Teacher'}
              dateRange={reportDateRange}
              teacherRemark={teacherRemark}
              attendanceRecords={getFilteredData(reportDateRange).attendance}
              testResults={getFilteredData(reportDateRange).results}
              tests={tests}
              allTestResults={testResults}
              feeTransactions={feeTransactions.filter(f => f.student_id === student.id)}
            />
          </div>
          <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
            <div className="flex gap-2 w-full no-print">
              <Button variant="outline" className="flex-1" onClick={handleWhatsAppCopy}>
                <Send className="w-4 h-4 mr-1" /> Copy for WhatsApp
              </Button>
              <Button className="flex-1 bg-[#1A56DB] hover:bg-[#1245B4] text-white" onClick={() => window.print()}>
                Print / Save PDF
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
