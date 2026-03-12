'use client';

import { useState } from 'react';
import { useApp } from '../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Megaphone, Plus } from 'lucide-react';
import { formatRelative } from '@/lib/utils';
import { toast } from 'sonner';
import { canAccess } from '@/lib/permissions';

export default function AnnouncementsPage() {
  const { profile, announcements, batches, profiles } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  const canWrite = canAccess(profile.role, 'students.write'); // owner/admin

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowCreate(false);
    toast.success('Announcement posted! 📢');
  };

  if (announcements.length === 0) {
    return (
      <>
        <PageHeader title="Announcements" />
        <EmptyState
          icon={Megaphone}
          title="No announcements yet"
          description="Post an announcement to communicate with your students and staff."
          actionLabel="Post First Announcement"
          onAction={() => setShowCreate(true)}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Announcements" description={`${announcements.length} announcements`}>
        {canWrite && (
          <Button onClick={() => setShowCreate(true)} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
            <Plus className="w-4 h-4 mr-2" /> New Announcement
          </Button>
        )}
      </PageHeader>

      <div className="space-y-4">
        {announcements
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .map(a => {
            const author = profiles.find(p => p.id === a.created_by);
            const batch = a.batch_id ? batches.find(b => b.id === a.batch_id) : null;

            return (
              <Card key={a.id} className="rounded-xl border border-[#E2E8F0]">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-base font-semibold text-[#0F172A]">{a.title}</h3>
                    <Badge variant="outline" className="text-xs ml-2 flex-shrink-0">
                      {batch ? batch.name : 'All Batches'}
                    </Badge>
                  </div>
                  {a.body && <p className="text-sm text-[#475569] mb-3 whitespace-pre-line">{a.body}</p>}
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <span>{author?.full_name || 'Unknown'}</span>
                    <span>•</span>
                    <span>{formatRelative(a.created_at)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {/* Create Drawer */}
      <Sheet open={showCreate} onOpenChange={setShowCreate}>
        <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]"><SheetTitle>New Announcement</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <form id="announcement-form" onSubmit={handleCreate} className="space-y-4">
              <div><Label>Title *</Label><Input name="title" placeholder="Important update" required className="mt-1" /></div>
              <div><Label>Message</Label><Textarea name="body" placeholder="Write your announcement..." rows={4} className="mt-1" /></div>
              <div>
                <Label>Target</Label>
                <Select name="batch_id">
                  <SelectTrigger className="mt-1"><SelectValue placeholder="All batches" /></SelectTrigger>
                  <SelectContent>
                    {batches.filter(b => b.is_active).map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </form>
          </div>
          <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
            <Button type="submit" form="announcement-form" className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white">
              <Megaphone className="w-4 h-4 mr-2" /> Post Announcement
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
