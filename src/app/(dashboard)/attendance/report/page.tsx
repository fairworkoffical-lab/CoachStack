'use client';

import { useState, useMemo } from 'react';
import { useApp } from '../../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, Search, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { formatDate, getAttendanceColor } from '@/lib/utils';
import { canAccess } from '@/lib/permissions';

export default function AttendanceReportPage() {
  const { attendance, students, batches, profile } = useApp();
  
  // Date filters defaulting to last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const [startDate, setStartDate] = useState(thirtyDaysAgo.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [batchFilter, setBatchFilter] = useState('all');
  const [studentSearch, setStudentSearch] = useState('');

  // Filtering records
  const filteredRecords = useMemo(() => {
    return attendance.filter(a => {
      if (batchFilter !== 'all' && a.batch_id !== batchFilter) return false;
      const d = new Date(a.date);
      if (startDate && d < new Date(startDate)) return false;
      if (endDate && d > new Date(endDate)) return false;
      if (studentSearch) {
        const student = students.find(s => s.id === a.student_id);
        if (!student?.full_name.toLowerCase().includes(studentSearch.toLowerCase())) return false;
      }
      return true;
    });
  }, [attendance, batchFilter, startDate, endDate, studentSearch, students]);

  // Aggregate stats from filtered records
  const stats = useMemo(() => {
    const present = filteredRecords.filter(a => a.status === 'present').length;
    const absent = filteredRecords.filter(a => a.status === 'absent').length;
    const late = filteredRecords.filter(a => a.status === 'late').length;
    const total = filteredRecords.length;
    
    return {
      presentPct: total ? Math.round((present / total) * 100) : 0,
      absentPct: total ? Math.round((absent / total) * 100) : 0,
      latePct: total ? Math.round((late / total) * 100) : 0,
      present, absent, late, total
    };
  }, [filteredRecords]);

  // Per-student summary
  const studentSummaries = useMemo(() => {
    const map = new Map();
    
    filteredRecords.forEach(record => {
      const s = students.find(x => x.id === record.student_id);
      if (!s) return;
      
      if (!map.has(s.id)) {
        map.set(s.id, {
          id: s.id,
          name: s.full_name,
          batchName: batches.find(b => b.id === s.batch_id)?.name || '—',
          present: 0,
          absent: 0,
          late: 0,
          total: 0
        });
      }
      
      const summary = map.get(s.id);
      summary[record.status]++;
      summary.total++;
    });
    
    return Array.from(map.values()).map(s => ({
      ...s,
      pct: Math.round((s.present / s.total) * 100)
    })).sort((a, b) => a.pct - b.pct); // Worst first
    
  }, [filteredRecords, students, batches]);

  // Native CSV Export without external libraries
  const handleExport = () => {
    if (studentSummaries.length === 0) return;
    
    const csvHeader = ['Student Name', 'Batch', 'Present Days', 'Absent Days', 'Late Days', 'Attendance %'];
    const csvRows = studentSummaries.map(s => [
      `"${s.name}"`, 
      `"${s.batchName}"`, 
      s.present, 
      s.absent, 
      s.late, 
      `${s.pct}%`
    ]);
    
    const csv = [csvHeader.join(','), ...csvRows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeBatches = batches.filter(b => b.is_active);

  return (
    <>
      <PageHeader title="Attendance Report" description="Analyze attendance patterns and generate CSV exports">
        {canAccess(profile.role, 'analytics') && (
          <Button onClick={handleExport} disabled={studentSummaries.length === 0} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
        )}
      </PageHeader>

      <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] mb-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label className="text-[#475569] mb-1.5 block text-xs font-semibold">Batch</Label>
            <Select value={batchFilter} onValueChange={(v) => { if (v) setBatchFilter(v); }}>
              <SelectTrigger><SelectValue placeholder="All Batches" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Batches</SelectItem>
                {activeBatches.map(b => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[#475569] mb-1.5 block text-xs font-semibold">Start Date</Label>
            <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div>
            <Label className="text-[#475569] mb-1.5 block text-xs font-semibold">End Date</Label>
            <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <div>
            <Label className="text-[#475569] mb-1.5 block text-xs font-semibold">Student Search</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <Input placeholder="Search name..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
        </div>
      </div>

      {stats.total > 0 ? (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="stat-card border-green-200 bg-green-50 shadow-none">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-800">Present</h3>
            </div>
            <p className="text-2xl font-bold text-green-700">{stats.presentPct}%</p>
            <p className="text-xs text-green-600 mt-1">{stats.present} individual records</p>
          </div>
          <div className="stat-card border-red-200 bg-red-50 shadow-none">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-red-800">Absent</h3>
            </div>
            <p className="text-2xl font-bold text-red-700">{stats.absentPct}%</p>
            <p className="text-xs text-red-600 mt-1">{stats.absent} individual records</p>
          </div>
          <div className="stat-card border-amber-200 bg-amber-50 shadow-none">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-amber-800">Late</h3>
            </div>
            <p className="text-2xl font-bold text-amber-700">{stats.latePct}%</p>
            <p className="text-xs text-amber-600 mt-1">{stats.late} individual records</p>
          </div>
        </div>
      ) : null}

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {studentSummaries.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                  <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Student Name</th>
                  <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Batch</th>
                  <th className="text-center text-xs font-semibold text-green-700 uppercase tracking-wider px-4 py-3">Present</th>
                  <th className="text-center text-xs font-semibold text-red-700 uppercase tracking-wider px-4 py-3">Absent</th>
                  <th className="text-center text-xs font-semibold text-amber-700 uppercase tracking-wider px-4 py-3">Late</th>
                  <th className="text-right text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Overall %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {studentSummaries.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3 font-medium text-[#0F172A]">{s.name}</td>
                    <td className="px-4 py-3 text-sm text-[#475569]">{s.batchName}</td>
                    <td className="px-4 py-3 text-sm font-medium text-green-600 text-center">{s.present}</td>
                    <td className="px-4 py-3 text-sm font-medium text-red-600 text-center">{s.absent}</td>
                    <td className="px-4 py-3 text-sm font-medium text-amber-600 text-center">{s.late}</td>
                    <td className={`px-4 py-3 font-bold text-right ${getAttendanceColor(s.pct)}`}>{s.pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-12 text-center text-[#94A3B8]">
              No attendance records found for these filters.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
