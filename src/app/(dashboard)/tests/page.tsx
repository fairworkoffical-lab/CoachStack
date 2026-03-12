'use client';

import { useState } from 'react';
import { useApp } from '../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Plus, Save } from 'lucide-react';
import { formatDate, getScoreColor } from '@/lib/utils';
import { toast } from 'sonner';
import Link from 'next/link';

export default function TestsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { tests, testResults, batches, students } = useApp();

  const testsWithStats = tests.map(test => {
    const results = testResults.filter(r => r.test_id === test.id);
    const marks = results.map(r => r.marks_obtained || 0);
    return {
      ...test,
      resultsCount: results.length,
      avgScore: marks.length ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length) : 0,
      highest: marks.length ? Math.max(...marks) : 0,
      lowest: marks.length ? Math.min(...marks) : 0,
      batchName: batches.find(b => b.id === test.batch_id)?.name || '',
    };
  }).sort((a, b) => new Date(b.test_date || '').getTime() - new Date(a.test_date || '').getTime());

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowCreate(false);
    toast.success('Test created! Now enter scores.');
  };

  if (tests.length === 0) {
    return (
      <>
        <PageHeader title="Tests & Scores" />
        <EmptyState
          icon={FileText}
          title="No tests yet"
          description="Create your first test to start tracking student performance."
          actionLabel="Create First Test"
          onAction={() => setShowCreate(true)}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Tests & Scores" description={`${tests.length} tests created`}>
        <Button onClick={() => setShowCreate(true)} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
          <Plus className="w-4 h-4 mr-2" /> Create Test
        </Button>
      </PageHeader>

      {/* Desktop table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Test</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Batch</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Date</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Max Marks</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Scored</th>
                <th className="text-left text-xs font-semibold text-[#475569] uppercase tracking-wider px-4 py-3">Avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {testsWithStats.map(t => {
                const pct = t.max_marks > 0 ? (t.avgScore / t.max_marks) * 100 : 0;
                return (
                  <tr key={t.id} className="hover:bg-[#F8FAFC] cursor-pointer transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/tests/${t.id}`} className="text-sm font-medium text-[#0F172A] hover:text-[#1A56DB]">
                        {t.title}
                      </Link>
                      {t.subject && <p className="text-xs text-[#94A3B8]">{t.subject}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-[#475569]">{t.batchName}</td>
                    <td className="px-4 py-3 text-sm text-[#475569]">{t.test_date ? formatDate(t.test_date) : '-'}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A]">{t.max_marks}</td>
                    <td className="px-4 py-3 text-sm text-[#475569]">{t.resultsCount} students</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-semibold px-2 py-0.5 rounded ${getScoreColor(pct)}`}>
                        {t.avgScore}/{t.max_marks}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-[#F1F5F9]">
          {testsWithStats.map(t => {
            const pct = t.max_marks > 0 ? (t.avgScore / t.max_marks) * 100 : 0;
            return (
              <Link key={t.id} href={`/tests/${t.id}`}>
                <div className="p-4 hover:bg-[#F8FAFC]">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">{t.title}</p>
                      <p className="text-xs text-[#94A3B8]">{t.batchName}</p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${getScoreColor(pct)}`}>
                      Avg: {t.avgScore}
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs text-[#475569]">
                    <span>{t.test_date ? formatDate(t.test_date) : ''}</span>
                    <span>Max: {t.max_marks}</span>
                    <span>{t.resultsCount} scored</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Create Test Drawer */}
      <Sheet open={showCreate} onOpenChange={setShowCreate}>
        <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]"><SheetTitle>Create Test</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <form id="test-form" onSubmit={handleCreate} className="space-y-4">
              <div><Label>Title *</Label><Input name="title" placeholder="Weekly Test 3 - Physics" required className="mt-1" /></div>
              <div>
                <Label>Batch *</Label>
                <Select name="batch_id">
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select batch" /></SelectTrigger>
                  <SelectContent>
                    {batches.filter(b => b.is_active).map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Subject</Label><Input name="subject" placeholder="Physics" className="mt-1" /></div>
              <div><Label>Test Date</Label><Input name="test_date" type="date" className="mt-1" /></div>
              <div><Label>Max Marks</Label><Input name="max_marks" type="number" defaultValue="100" className="mt-1" /></div>
            </form>
          </div>
          <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
            <Button type="submit" form="test-form" className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white">
              <Save className="w-4 h-4 mr-2" /> Create Test
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
