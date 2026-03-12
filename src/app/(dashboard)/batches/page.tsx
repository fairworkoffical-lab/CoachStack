'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '../layout';
import { canAccess } from '@/lib/permissions';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Users, Plus, Edit2, Archive } from 'lucide-react';
import { toast } from 'sonner';
import type { Batch } from '@/types/database';

export default function BatchesPage() {
  const { batches, students, profiles, profile, addBatch, updateBatch, archiveBatch } = useApp();
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Batch | null>(null);

  const activeBatches = batches.filter(b => b.is_active);
  const teachers = profiles.filter(p => p.role === 'teacher');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    if (editingBatch) {
      // Update
      updateBatch(editingBatch.id, {
        name: formData.get('name') as string,
        subject: formData.get('subject') as string || null,
        teacher_id: formData.get('teacher_id') as string || null,
        schedule: formData.get('schedule') as string || null,
        max_students: parseInt(formData.get('max_students') as string) || 60,
      });
      toast.success('Batch updated');
    } else {
      // Create
      const newBatch: Batch = {
        id: crypto.randomUUID(),
        institute_id: profile.institute_id || 'demo-institute-001',
        name: formData.get('name') as string,
        subject: formData.get('subject') as string || null,
        teacher_id: formData.get('teacher_id') as string || null,
        schedule: formData.get('schedule') as string || null,
        max_students: parseInt(formData.get('max_students') as string) || 60,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      addBatch(newBatch);
      toast.success('Batch created! 🎉');
    }

    setShowDrawer(false);
    setEditingBatch(null);
  };

  const handleArchiveConfirm = () => {
    if (archiveTarget) {
      archiveBatch(archiveTarget.id);
      toast.success('Batch archived');
      setArchiveTarget(null);
    }
  };

  const openEdit = (batch: Batch) => {
    setEditingBatch(batch);
    setShowDrawer(true);
  };

  const openCreate = () => {
    setEditingBatch(null);
    setShowDrawer(true);
  };

  if (activeBatches.length === 0) {
    return (
      <>
        <PageHeader title="Batches" />
        <EmptyState
          icon={Users}
          title="No batches yet"
          description="Create your first batch to start organizing students."
          actionLabel="Create First Batch"
          onAction={openCreate}
        />
        {renderDrawer()}
      </>
    );
  }

  function renderDrawer() {
    return (
      <Sheet open={showDrawer} onOpenChange={(open) => { setShowDrawer(open); if (!open) setEditingBatch(null); }}>
        <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]">
            <SheetTitle>{editingBatch ? 'Edit Batch' : 'Create New Batch'}</SheetTitle>
          </SheetHeader>
            <div className="flex-1 overflow-y-auto p-4">
              <form id="batch-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Batch Name *</Label>
                  <Input name="name" defaultValue={editingBatch?.name || ''} placeholder="JEE 2025 - Morning" required className="mt-1" />
                </div>
                <div>
                  <Label>Subject</Label>
                  <Input name="subject" defaultValue={editingBatch?.subject || ''} placeholder="Physics / PCM / All Subjects" className="mt-1" />
                </div>
                <div>
                  <Label>Assign Teacher</Label>
                  <Select name="teacher_id" defaultValue={editingBatch?.teacher_id || ''}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select teacher" /></SelectTrigger>
                    <SelectContent>
                      {teachers.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Schedule</Label>
                  <Input name="schedule" defaultValue={editingBatch?.schedule || ''} placeholder="Mon/Wed/Fri 8am-10am" className="mt-1" />
                </div>
                <div>
                  <Label>Max Students</Label>
                  <Input name="max_students" type="number" defaultValue={editingBatch?.max_students || 60} min={1} className="mt-1" />
                </div>
              </form>
            </div>
            <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
              <Button type="submit" form="batch-form" className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white">
                {editingBatch ? 'Update Batch' : 'Create Batch'}
              </Button>
            </SheetFooter>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <>
      <PageHeader title="Batches" description={`${activeBatches.length} active batch${activeBatches.length !== 1 ? 'es' : ''}`}>
        {canAccess(profile.role, 'batches.write') && (
          <Button onClick={openCreate} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
            <Plus className="w-4 h-4 mr-2" /> Create Batch
          </Button>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeBatches.map(batch => {
          const batchStudents = students.filter(s => s.batch_id === batch.id && s.is_active);
          const teacherName = profiles.find(p => p.id === batch.teacher_id)?.full_name || 'Unassigned';
          const capacityPercent = Math.round((batchStudents.length / batch.max_students) * 100);

          return (
            <div key={batch.id} className="stat-card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <Link href={`/batches/${batch.id}`} className="flex-1">
                  <h3 className="text-sm font-semibold text-[#0F172A] hover:text-[#1A56DB] transition-colors">{batch.name}</h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5">{batch.subject || 'General'}</p>
                </Link>
                {canAccess(profile.role, 'batches.write') && (
                  <div className="flex items-center gap-1 ml-2">
                    <button onClick={() => openEdit(batch)} className="p-1.5 rounded-md hover:bg-[#F8FAFC] text-[#94A3B8] hover:text-[#475569]" title="Edit">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setArchiveTarget(batch)} className="p-1.5 rounded-md hover:bg-red-50 text-[#94A3B8] hover:text-red-500" title="Archive">
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs text-[#475569]">
                <div className="flex justify-between"><span>Teacher</span><span className="font-medium text-[#0F172A]">{teacherName}</span></div>
                <div className="flex justify-between"><span>Schedule</span><span className="font-medium text-[#0F172A]">{batch.schedule || '—'}</span></div>
                <div className="flex justify-between"><span>Students</span>
                  <span className="font-medium text-[#0F172A]">{batchStudents.length} / {batch.max_students}</span>
                </div>
              </div>

              {/* Capacity bar */}
              <div className="mt-3">
                <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${capacityPercent >= 90 ? 'bg-red-500' : capacityPercent >= 70 ? 'bg-amber-500' : 'bg-[#1A56DB]'}`}
                    style={{ width: `${Math.min(100, capacityPercent)}%` }}
                  />
                </div>
              </div>

              <Link href={`/batches/${batch.id}`}>
                <Badge variant="outline" className="mt-3 text-[10px] cursor-pointer hover:bg-[#EFF6FF]">
                  View Details →
                </Badge>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Drawers & Dialogs */}
      {renderDrawer()}

      <AlertDialog open={!!archiveTarget} onOpenChange={(open: boolean) => { if (!open) setArchiveTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive Batch</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to archive &quot;{archiveTarget?.name}&quot;? Archived batches won&apos;t appear in dropdowns and students can&apos;t be added to them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleArchiveConfirm} className="bg-red-600 hover:bg-red-700 text-white">
              Archive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
