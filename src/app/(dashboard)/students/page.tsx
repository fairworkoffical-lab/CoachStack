'use client';

import { useState, useMemo, useEffect } from 'react';
import { useApp } from '../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { GraduationCap, Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCurrency, getFeeStatus, getFeeStatusLabel } from '@/lib/utils';
import Link from 'next/link';
import { canAccess } from '@/lib/permissions';
import { toast } from 'sonner';
import { handleSaveError } from '@/lib/handle-error';
import type { Student } from '@/types/database';

const PAGE_SIZE = 25;

export default function StudentsPage() {
  const { profile, students: allStudents, batches, addStudent, getStudentFeePaid } = useApp();
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [feeFilter, setFeeFilter] = useState('all');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const [showAddDrawer, setShowAddDrawer] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const handleSearch = (value: string) => {
    setSearch(value);
    if (searchTimeout) clearTimeout(searchTimeout);
    const timeout = setTimeout(() => setDebouncedSearch(value), 300);
    setSearchTimeout(timeout);
  };

  const filteredStudents = useMemo(() => {
    return allStudents
      .filter(s => s.is_active)
      .map(s => {
        const fee_paid = getStudentFeePaid(s.id);
        return {
          ...s,
          fee_paid,
          fee_due: Math.max(0, s.total_fee - fee_paid),
          batch_name: batches.find(b => b.id === s.batch_id)?.name || '',
          fee_status: getFeeStatus(s.total_fee, fee_paid)
        };
      })
      .filter(s => {
        if (debouncedSearch && !s.full_name.toLowerCase().includes(debouncedSearch.toLowerCase())) return false;
        if (batchFilter !== 'all' && s.batch_id !== batchFilter) return false;
        if (feeFilter !== 'all' && feeFilter !== s.fee_status) return false;
        return true;
      })
      .sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());
  }, [debouncedSearch, batchFilter, feeFilter, allStudents, batches, getStudentFeePaid]);

  // Reset page when filters change
  useEffect(() => setCurrentPage(1), [debouncedSearch, batchFilter, feeFilter]);

  const totalPages = Math.ceil(filteredStudents.length / PAGE_SIZE);
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    
    try {
      const newStudent: Student = {
        id: crypto.randomUUID(),
        institute_id: profile.institute_id || 'demo-institute-001',
        full_name: fd.get('full_name') as string,
        parent_name: fd.get('parent_name') as string || null,
        parent_email: fd.get('parent_email') as string || null,
        parent_phone: fd.get('parent_phone') as string || null,
        batch_id: fd.get('batch_id') as string || null,
        total_fee: parseInt(fd.get('total_fee') as string) || 0,
        enrollment_date: new Date().toISOString(),
        date_of_birth: null,
        deactivated_at: null,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      
      addStudent(newStudent);
      setShowAddDrawer(false);
      toast.success('Student added successfully');
    } catch (err) {
      handleSaveError('student', err);
    }
  };

  const activeBatches = batches.filter(b => b.is_active);

  if (allStudents.length === 0) {
    return (
      <>
        <PageHeader title="Students" />
        <EmptyState
          icon={GraduationCap}
          title="No students yet"
          description="Add your first student to start tracking attendance, tests, and fees."
          actionLabel="Add First Student"
          onAction={() => setShowAddDrawer(true)}
        />
        {renderAddDrawer()}
      </>
    );
  }

  function renderAddDrawer() {
    return (
      <Sheet open={showAddDrawer} onOpenChange={setShowAddDrawer}>
        <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]">
            <SheetTitle>Add New Student</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <form id="student-form" onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <Label>Full Name *</Label>
                <Input name="full_name" required placeholder="Rajesh Kumar" className="mt-1" />
              </div>
              <div>
                <Label>Batch</Label>
                <Select name="batch_id">
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select batch" /></SelectTrigger>
                  <SelectContent>
                    {activeBatches.map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Total Fee (₹) *</Label>
                <Input name="total_fee" type="number" required min={0} placeholder="15000" className="mt-1" />
              </div>
              <div className="pt-4 border-t border-[#E2E8F0]">
                <h4 className="text-sm font-semibold text-[#0F172A] mb-3">Parent Details</h4>
                <div className="space-y-4">
                  <div>
                    <Label>Parent Name</Label>
                    <Input name="parent_name" placeholder="Suresh Kumar" className="mt-1" />
                  </div>
                  <div>
                    <Label>Parent Phone</Label>
                    <Input name="parent_phone" placeholder="+91 9876543210" className="mt-1" />
                  </div>
                  <div>
                    <Label>Parent Email</Label>
                    <Input name="parent_email" type="email" placeholder="suresh@example.com" className="mt-1" />
                  </div>
                </div>
              </div>
            </form>
          </div>
          <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
            <Button type="submit" form="student-form" className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white">
              Save Student
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <>
      <PageHeader title="Students" description={`${allStudents.filter(s => s.is_active).length} total students`}>
        {canAccess(profile.role, 'students.write') && (
          <Button onClick={() => setShowAddDrawer(true)} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
            <Plus className="w-4 h-4 mr-2" /> Add Student
          </Button>
        )}
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <Input placeholder="Search students..." value={search} onChange={(e) => handleSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={batchFilter} onValueChange={(v) => setBatchFilter(v || 'all')}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All batches" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Batches</SelectItem>
            {activeBatches.map(b => (
              <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={feeFilter} onValueChange={(v) => setFeeFilter(v || 'all')}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Fee status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="partial">Partial</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table (desktop) / Cards (mobile) */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Name</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Batch</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Total Fee</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Paid</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Due</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {paginatedStudents.map((s) => (
                <tr key={s.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3 font-medium text-[#0F172A]">
                    <Link href={`/students/${s.id}`} className="hover:text-[#1A56DB]">{s.full_name}</Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#475569]">{s.batch_name || '—'}</td>
                  <td className="px-4 py-3 text-sm text-[#0F172A]">{formatCurrency(s.total_fee)}</td>
                  <td className="px-4 py-3 text-sm text-green-600">{formatCurrency(s.fee_paid)}</td>
                  <td className="px-4 py-3 text-sm text-red-600">{formatCurrency(s.fee_due)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={s.fee_status === 'paid' ? 'bg-green-50 text-green-700' : s.fee_status === 'partial' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}>
                      {getFeeStatusLabel(s.fee_status)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-[#F1F5F9]">
          {paginatedStudents.map((s) => (
            <Link key={s.id} href={`/students/${s.id}`}>
              <div className="p-4 hover:bg-[#F8FAFC] transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#0F172A]">{s.full_name}</span>
                  <Badge variant="outline" className={`text-[10px] ${s.fee_status === 'paid' ? 'bg-green-50 text-green-700' : s.fee_status === 'partial' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                    {getFeeStatusLabel(s.fee_status)}
                  </Badge>
                </div>
                <p className="text-xs text-[#94A3B8] mb-2">{s.batch_name || '—'}</p>
                <div className="flex items-center justify-between text-xs text-[#475569]">
                  <span>Fee: {formatCurrency(s.total_fee)}</span>
                  <span>Paid: {formatCurrency(s.fee_paid)}</span>
                  <span className="text-red-600">Due: {formatCurrency(s.fee_due)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredStudents.length === 0 && (
          <div className="p-8 text-center text-sm text-[#94A3B8]">No students found matching your filters.</div>
        )}

        {/* Pagination */
        totalPages > 1 && (
          <div className="p-4 border-t border-[#E2E8F0] flex items-center justify-between">
            <span className="text-sm text-[#475569]">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}-{Math.min(currentPage * PAGE_SIZE, filteredStudents.length)} of {filteredStudents.length} students
            </span>
            <div className="flex gap-1">
              <Button size="icon" variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="w-8 h-8">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="w-8 h-8">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {renderAddDrawer()}
    </>
  );
}
