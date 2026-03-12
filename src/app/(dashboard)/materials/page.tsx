'use client';

import { useState } from 'react';
import { useApp } from '../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { BookOpen, Plus, FileText, Download, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { canAccess } from '@/lib/permissions';
import { toast } from 'sonner';
import { handleSaveError } from '@/lib/handle-error';
import type { Material } from '@/types/database';

export default function MaterialsPage() {
  const { profile, materials, batches, addMaterial } = useApp();
  const [showUpload, setShowUpload] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const activeBatches = batches.filter(b => b.is_active);

  const filteredMaterials = activeFilter === 'all' 
    ? materials 
    : materials.filter(m => m.batch_id === activeFilter);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    
    try {
      const isPdf = selectedFile?.type.includes('pdf') || selectedFile?.name.endsWith('.pdf');
      
      const newMaterial: Material = {
        id: crypto.randomUUID(),
        institute_id: profile.institute_id || 'demo-institute-001',
        title: form.get('title') as string,
        subject: form.get('subject') as string || null,
        batch_id: (form.get('batch_id') as string) === 'all' ? null : (form.get('batch_id') as string),
        file_url: selectedFile ? URL.createObjectURL(selectedFile) : null,
        file_type: isPdf ? 'pdf' : 'doc',
        uploaded_by: profile.id,
        created_at: new Date().toISOString(),
      };
      
      addMaterial(newMaterial);
      setShowUpload(false);
      setSelectedFile(null);
      toast.success('Material uploaded successfully');
    } catch (err) {
      handleSaveError('material', err);
    }
  };

  return (
    <>
      <PageHeader title="Study Materials" description="Upload and share notes, assignments, and resources">
        {canAccess(profile.role, 'materials.write') && (
          <Button onClick={() => setShowUpload(true)} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
            <Plus className="w-4 h-4 mr-2" /> Upload Material
          </Button>
        )}
      </PageHeader>

      <div className="flex gap-2 overflow-x-auto pb-4 mb-2 scrollbar-hide">
        <Button
          variant={activeFilter === 'all' ? 'default' : 'outline'}
          className={`rounded-full whitespace-nowrap ${activeFilter === 'all' ? 'bg-[#1A56DB] text-white hover:bg-[#1245B4]' : 'bg-white text-[#475569] border-[#E2E8F0]'}`}
          onClick={() => setActiveFilter('all')}
        >
          All Materials
        </Button>
        {activeBatches.map(batch => (
          <Button
            key={batch.id}
            variant={activeFilter === batch.id ? 'default' : 'outline'}
            className={`rounded-full whitespace-nowrap ${activeFilter === batch.id ? 'bg-[#1A56DB] text-white hover:bg-[#1245B4]' : 'bg-white text-[#475569] border-[#E2E8F0]'}`}
            onClick={() => setActiveFilter(batch.id)}
          >
            {batch.name}
          </Button>
        ))}
      </div>

      {filteredMaterials.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No materials found"
          description="Upload study materials to share them with students."
          actionLabel="Upload Material"
          onAction={() => setShowUpload(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMaterials.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(material => {
            const batch = batches.find(b => b.id === material.batch_id);
            return (
              <div 
                key={material.id} 
                className="group stat-card relative overflow-hidden flex flex-col hover:border-[#1A56DB]/30 hover:shadow-md transition-all cursor-pointer"
                onClick={() => material.file_url && window.open(material.file_url, '_blank')}
              >
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2.5 bg-blue-50 text-[#1A56DB] rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                    {material.subject && <Badge variant="outline" className="text-[10px] bg-[#F8FAFC]">{material.subject}</Badge>}
                  </div>
                  <h3 className="font-semibold text-[#0F172A] group-hover:text-[#1A56DB] transition-colors line-clamp-2">{material.title}</h3>
                  <div className="mt-2 text-xs text-[#94A3B8]">
                    {batch ? `For: ${batch.name}` : 'For: All Batches'}
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-[#F1F5F9] flex items-center justify-between">
                  <span className="text-xs text-[#94A3B8]">{formatDate(material.created_at)}</span>
                  <div className="flex items-center gap-1 text-[#1A56DB] opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs font-medium">Open</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Drawer */}
      <Sheet open={showUpload} onOpenChange={setShowUpload}>
        <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]"><SheetTitle>Upload Material</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <form id="material-form" onSubmit={handleUpload} className="space-y-4">
              <div><Label>Title *</Label><Input name="title" required placeholder="Physics Ch-1 Notes" className="mt-1" /></div>
              <div>
                <Label>Assign to Batch</Label>
                <Select name="batch_id" defaultValue="all">
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select batch" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Batches (General)</SelectItem>
                    {activeBatches.map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Subject</Label><Input name="subject" placeholder="Physics" className="mt-1" /></div>
              <div>
                <Label>File *</Label>
                <div className="mt-1 flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-[#E2E8F0] border-dashed rounded-lg cursor-pointer bg-[#F8FAFC] hover:bg-[#F1F5F9] hover:border-[#1A56DB]/50 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Download className="w-8 h-8 mb-2 text-[#94A3B8]" />
                      <p className="mb-1 text-sm text-[#475569]"><span className="font-semibold text-[#1A56DB]">Click to upload</span> or drag and drop</p>
                      <p className="text-xs text-[#94A3B8]">PDF, DOC, JPG (Max 10MB)</p>
                    </div>
                    <input type="file" className="hidden" required onChange={handleFileChange} accept=".pdf,.doc,.docx,.jpg,.png" />
                  </label>
                </div>
                {selectedFile && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    ✓ Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>
            </form>
          </div>
          <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
            <Button type="submit" form="material-form" className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white" disabled={!selectedFile}>
              Upload Material
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
