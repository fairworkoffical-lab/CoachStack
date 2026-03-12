'use client';

import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { CheckSquare, Save } from 'lucide-react';
import { toast } from 'sonner';
import { isFutureDate } from '@/lib/utils';
import type { AttendanceStatus } from '@/types/database';

interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus | null;
}

export default function AttendancePage() {
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const { students, attendance, batches } = useApp();

  const batchStudents = students.filter(
    s => s.batch_id === selectedBatch && s.is_active
  );

  // Initialize records when batch changes
  useEffect(() => {
    if (selectedBatch && batchStudents.length > 0) {
      // Check for existing attendance
      const existing = attendance.filter(
        a => a.batch_id === selectedBatch && a.date === selectedDate
      );

      setRecords(
        batchStudents.map(s => ({
          studentId: s.id,
          status: existing.find(a => a.student_id === s.id)?.status || null,
        }))
      );
      setFocusedIndex(0);
    }
  }, [selectedBatch, selectedDate]);

  // Keyboard shortcuts
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!selectedBatch || records.length === 0) return;
    const key = e.key.toLowerCase();

    if (key === 'p' || key === 'a' || key === 'l') {
      e.preventDefault();
      const statusMap: Record<string, AttendanceStatus> = { p: 'present', a: 'absent', l: 'late' };
      setRecords(prev => {
        const updated = [...prev];
        updated[focusedIndex] = { ...updated[focusedIndex], status: statusMap[key] };
        return updated;
      });
      // Move to next unmarked
      setFocusedIndex(prev => Math.min(prev + 1, records.length - 1));
    }
    if (key === 'arrowdown') { e.preventDefault(); setFocusedIndex(prev => Math.min(prev + 1, records.length - 1)); }
    if (key === 'arrowup') { e.preventDefault(); setFocusedIndex(prev => Math.max(prev - 1, 0)); }
  }, [selectedBatch, records.length, focusedIndex]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const markAll = (status: AttendanceStatus) => {
    setRecords(prev => prev.map(r => ({ ...r, status })));
    toast.success(`Marked all as ${status}`);
  };

  const markStatus = (index: number, status: AttendanceStatus) => {
    setRecords(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], status };
      return updated;
    });
    setFocusedIndex(index);
  };

  const handleSave = async () => {
    const unmarked = records.filter(r => r.status === null);
    if (unmarked.length > 0) {
      toast.error(`${unmarked.length} students still unmarked`);
      return;
    }
    setSaving(true);
    // Optimistic — simulate save
    await new Promise(resolve => setTimeout(resolve, 500));
    setSaving(false);
    toast.success(`✅ Attendance saved for ${records.length} students.`);
  };

  const markedCount = records.filter(r => r.status !== null).length;
  const dateDisabled = isFutureDate(selectedDate);

  return (
    <>
      <PageHeader title="Mark Attendance" description="Select a batch and date to get started">
        {selectedBatch && records.length > 0 && (
          <Button
            onClick={handleSave}
            disabled={saving || dateDisabled}
            className="bg-[#1A56DB] hover:bg-[#1245B4] text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Attendance'}
          </Button>
        )}
      </PageHeader>

      {/* Batch & Date Selection */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <Select value={selectedBatch} onValueChange={(v) => setSelectedBatch(v || '')}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="Select batch" />
          </SelectTrigger>
          <SelectContent>
            {batches.filter(b => b.is_active).map(b => (
              <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={selectedDate}
          max={new Date().toISOString().split('T')[0]}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full sm:w-48"
        />
      </div>

      {dateDisabled && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-amber-700">Cannot mark attendance for future dates.</p>
        </div>
      )}

      {selectedBatch && records.length > 0 && !dateDisabled && (
        <>
          {/* Progress + Quick Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <Badge className="bg-blue-50 text-[#1A56DB] text-sm px-3 py-1">
                {markedCount} / {records.length} marked
              </Badge>
              <div className="hidden sm:flex items-center gap-1 text-xs text-[#94A3B8]">
                <kbd className="px-1.5 py-0.5 bg-[#F1F5F9] rounded text-[10px] font-mono">P</kbd> Present
                <kbd className="px-1.5 py-0.5 bg-[#F1F5F9] rounded text-[10px] font-mono ml-2">A</kbd> Absent
                <kbd className="px-1.5 py-0.5 bg-[#F1F5F9] rounded text-[10px] font-mono ml-2">L</kbd> Late
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => markAll('present')}>
              Mark All Present
            </Button>
          </div>

          {/* Student List */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#F1F5F9]">
            {records.map((record, index) => {
              const student = batchStudents.find(s => s.id === record.studentId);
              if (!student) return null;
              const isFocused = index === focusedIndex;

              return (
                <div
                  key={record.studentId}
                  className={`flex items-center justify-between p-4 transition-colors ${
                    isFocused ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setFocusedIndex(index)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#94A3B8] w-6 text-right">{index + 1}</span>
                    <span className="text-sm font-medium text-[#0F172A]">{student.full_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(['present', 'absent', 'late'] as AttendanceStatus[]).map(status => (
                      <button
                        key={status}
                        onClick={() => markStatus(index, status)}
                        className={`attendance-btn attendance-btn-${status} ${
                          record.status === status ? 'active' : ''
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {selectedBatch && batchStudents.length === 0 && (
        <EmptyState
          icon={CheckSquare}
          title="No students in this batch"
          description="Add students to this batch first, then come back to mark attendance."
          actionLabel="Go to Students"
          actionHref="/students"
        />
      )}

      {!selectedBatch && (
        <div className="text-center py-16">
          <CheckSquare className="w-12 h-12 text-[#E2E8F0] mx-auto mb-4" />
          <p className="text-[#94A3B8]">Select a batch to start marking attendance</p>
        </div>
      )}
    </>
  );
}
