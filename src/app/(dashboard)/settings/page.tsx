'use client';

import { useState } from 'react';
import { useApp } from '../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Save, UserPlus, Building2, ShieldAlert, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { handleSaveError } from '@/lib/handle-error';
import { canAccess } from '@/lib/permissions';
import type { Profile } from '@/types/database';

export default function SettingsPage() {
  const { profile, institute, updateInstitute, profiles, addProfile, removeProfile } = useApp();
  const [showInviteArgs, setShowInviteArgs] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  // Protect route
  if (!canAccess(profile.role, 'settings')) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <ShieldAlert className="w-12 h-12 text-red-500 mb-4 opacity-75" />
        <h2 className="text-xl font-bold text-[#0F172A]">Access Denied</h2>
        <p className="text-[#94A3B8] mt-2 text-center max-w-md">
          You do not have permission to view or modify settings. This area is restricted to owners and administrators.
        </p>
      </div>
    );
  }

  const handleInstituteUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      updateInstitute({
        name: form.get('name') as string,
        owner_name: form.get('owner_name') as string,
        email: form.get('email') as string,
        phone: form.get('phone') as string,
        address: form.get('address') as string,
        city: form.get('city') as string,
        state: form.get('state') as string,
        pincode: form.get('pincode') as string,
      });
      // Also save to localStorage in demo mode to persist personalize
      localStorage.setItem('cs_institute_name', form.get('name') as string);
      localStorage.setItem('cs_owner_name', form.get('owner_name') as string);
      localStorage.setItem('cs_city', form.get('city') as string);
      localStorage.setItem('cs_state', form.get('state') as string);
      toast.success('Institute profile updated successfully');
    } catch (err) {
      handleSaveError('settings', err);
    }
  };

  const handleInviteStaff = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const email = form.get('email') as string;
      const role = form.get('role') as Profile['role'];
      
      const newStaff: Profile = {
        id: crypto.randomUUID(),
        institute_id: institute.id,
        email: email,
        full_name: (form.get('name') as string) || email.split('@')[0],
        role: role,
        is_active: true,
        avatar_url: null,
        created_at: new Date().toISOString()
      };
      
      addProfile(newStaff);
      setShowInviteArgs(false);
      toast.success(`Invitation sent to ${email}`);
    } catch (err) {
      handleSaveError('staff', err);
    }
  };

  const handleDeleteInstitute = () => {
    if (deleteConfirm !== institute.name) return;
    toast.error('Institute deletion is disabled in demo mode.');
    setDeleteConfirm('');
  };

  const activeStaff = profiles.filter(p => p.is_active);

  return (
    <div className="max-w-4xl max-w-full">
      <PageHeader title="Settings" description="Manage your institute profile, staff, and preferences" />

      <div className="space-y-6">
        {/* Institute Profile */}
        <Card className="rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <CardHeader className="bg-[#F8FAFC] border-b border-[#E2E8F0] pb-4">
            <CardTitle className="flex items-center gap-2 text-lg text-[#0F172A]">
              <Building2 className="w-5 h-5 text-[#1A56DB]" /> Institute Profile
            </CardTitle>
            <CardDescription>Update your institute details and contact information.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleInstituteUpdate}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-2">
                  <Label>Institute Name</Label>
                  <Input name="name" defaultValue={institute.name} required />
                </div>
                <div className="space-y-2">
                  <Label>Owner Name</Label>
                  <Input name="owner_name" defaultValue={institute.owner_name} required />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input name="email" type="email" defaultValue={institute.email} required />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input name="phone" defaultValue={institute.phone || ''} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Address</Label>
                  <Input name="address" defaultValue={institute.address || ''} />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input name="city" defaultValue={institute.city || ''} />
                </div>
                <div className="space-y-2">
                  <Label>State</Label>
                  <Input name="state" defaultValue={institute.state || ''} />
                </div>
                <div className="space-y-2">
                  <Label>Pincode</Label>
                  <Input name="pincode" defaultValue={institute.pincode || ''} />
                </div>
              </div>
              
              <div className="mt-6 flex justify-end">
                <Button type="submit" className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
                  <Save className="w-4 h-4 mr-2" /> Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Staff Management */}
        {profile.role === 'owner' && (
          <Card className="rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden mt-6">
            <CardHeader className="bg-[#F8FAFC] border-b border-[#E2E8F0] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg text-[#0F172A]">Staff & Permissions</CardTitle>
                <CardDescription>Manage teachers, admins, and their access.</CardDescription>
              </div>
              <Button onClick={() => setShowInviteArgs(true)} className="bg-white border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]">
                <UserPlus className="w-4 h-4 mr-2" /> Invite Staff
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-[#F1F5F9]">
                {activeStaff.map(staff => (
                  <div key={staff.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-[#0F172A]">{staff.full_name}</p>
                        {staff.id === profile.id && <Badge variant="outline" className="text-[10px] bg-blue-50 text-[#1A56DB] border-blue-200">You</Badge>}
                      </div>
                      <p className="text-sm text-[#475569]">{staff.email}</p>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <Badge variant="secondary" className="bg-[#F1F5F9] text-[#475569] font-normal capitalize cursor-default">
                        {staff.role}
                      </Badge>
                      {staff.id !== profile.id && staff.role !== 'owner' && (
                        <Button variant="ghost" size="sm" onClick={() => removeProfile(staff.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 h-8">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Danger Zone */}
        {profile.role === 'owner' && (
          <Card className="rounded-xl border-red-200 shadow-sm overflow-hidden mt-6 bg-red-50/30">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg text-red-700 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" /> Danger Zone
              </CardTitle>
              <CardDescription className="text-red-600/80">
                Irreversible / destructive actions. Proceed with caution.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-5 border border-red-200 bg-white rounded-lg">
                <h4 className="font-semibold text-[#0F172A]">Delete Institute</h4>
                <p className="text-sm text-[#475569] mt-1 mb-4">
                  This will permanently delete your institute, all students, fee records, and data. This action cannot be undone.
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Input 
                    placeholder={`Type "${institute.name}" to confirm`} 
                    value={deleteConfirm}
                    onChange={(e) => setDeleteConfirm(e.target.value)}
                    className="max-w-sm border-red-200 focus-visible:ring-red-500"
                  />
                  <Button 
                    variant="destructive" 
                    disabled={deleteConfirm !== institute.name}
                    onClick={handleDeleteInstitute}
                  >
                    Delete Institute
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Staff Invite Sheet */}
      <Sheet open={showInviteArgs} onOpenChange={setShowInviteArgs}>
        <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]"><SheetTitle>Invite Staff Member</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <form id="invite-form" onSubmit={handleInviteStaff} className="space-y-4">
              <div>
                <Label>Name</Label>
                <Input name="name" placeholder="John Doe" className="mt-1" />
              </div>
              <div>
                <Label>Email *</Label>
                <Input type="email" name="email" required placeholder="john@example.com" className="mt-1" />
              </div>
              <div>
                <Label>Role *</Label>
                <Select name="role" defaultValue="teacher">
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select role" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin (Full Access)</SelectItem>
                    <SelectItem value="teacher">Teacher (Limited Access)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </form>
          </div>
          <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
            <Button type="submit" form="invite-form" className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white">
              Send Invitation
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
