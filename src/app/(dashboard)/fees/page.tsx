'use client';

import { useState } from 'react';
import { useApp } from '../layout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { IndianRupee, Plus, Copy, TrendingUp, TrendingDown, Users } from 'lucide-react';
import { formatCurrency, generateFeeReminderMessage, copyToClipboard } from '@/lib/utils';
import { toast } from 'sonner';
import { handleSaveError } from '@/lib/handle-error';
import { canAccess } from '@/lib/permissions';
import Link from 'next/link';
import type { FeeTransaction } from '@/types/database';

export default function FeesPage() {
  const { profile, institute, students, feeTransactions, batches, addFeeTransaction, getStudentFeePaid } = useApp();
  const [showCollect, setShowCollect] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  
  // Overpayment dialog state
  const [showOverpaymentDialog, setShowOverpaymentDialog] = useState(false);
  const [overpaymentAmount, setOverpaymentAmount] = useState(0);
  const [pendingPayment, setPendingPayment] = useState<FeeTransaction | null>(null);

  if (!canAccess(profile.role, 'fees.read')) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[#94A3B8]">You don&apos;t have access to fee management.</p>
      </div>
    );
  }

  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Reactive Stats
  const totalCollectible = students.filter(s => s.is_active).reduce((sum, s) => sum + s.total_fee, 0);
  const totalCollected = feeTransactions.reduce((sum, f) => sum + f.amount, 0);
  const collectedThisMonth = feeTransactions
    .filter(f => f.payment_date.startsWith(thisMonth))
    .reduce((sum, f) => sum + f.amount, 0);

  // Defaulters
  const defaulters = students
    .filter(s => s.is_active)
    .map(s => {
      const paid = getStudentFeePaid(s.id);
      const due = s.total_fee - paid;
      return { ...s, fee_paid: paid, fee_due: due, batch_name: batches.find(b => b.id === s.batch_id)?.name || '' };
    })
    .filter(s => s.fee_due > 0)
    .sort((a, b) => b.fee_due - a.fee_due);

  const handleCopyReminder = async (student: typeof defaulters[0]) => {
    const message = generateFeeReminderMessage(
      student.parent_name || 'Parent',
      institute.name,
      student.full_name,
      student.fee_due
    );
    const success = await copyToClipboard(message);
    if (success) {
      toast.success('Copied to clipboard ✅');
    } else {
      toast.error('Could not copy to clipboard');
    }
  };

  const commitPayment = (tx: FeeTransaction) => {
    try {
      addFeeTransaction(tx);
      setShowCollect(false);
      setShowOverpaymentDialog(false);
      setPendingPayment(null);
      setSelectedStudentId('');
      toast.success(`✅ Payment of ${formatCurrency(tx.amount)} recorded successfully.`);
    } catch (err) {
      handleSaveError('fee', err);
    }
  };

  const handleRecordPayment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const amountStr = form.get('amount') as string;
    if (!amountStr) return;
    const amount = parseFloat(amountStr);
    const studentId = form.get('student_id') as string;

    const newTx: FeeTransaction = {
      id: crypto.randomUUID(),
      institute_id: profile.institute_id || 'demo-institute-001',
      student_id: studentId,
      amount: amount,
      payment_method: (form.get('payment_method') as 'upi' | 'cash' | 'bank_transfer' | 'cheque') || 'cash',
      reference_id: (form.get('reference_id') as string) || null,
      payment_date: form.get('payment_date') as string || new Date().toISOString(),
      notes: (form.get('notes') as string) || null,
      recorded_by: profile.id,
      created_at: new Date().toISOString()
    };

    // Overpayment check
    const student = students.find(s => s.id === studentId);
    if (student) {
      const currentPaid = getStudentFeePaid(studentId);
      if (currentPaid + amount > student.total_fee) {
        const over = currentPaid + amount - student.total_fee;
        setOverpaymentAmount(over);
        setPendingPayment(newTx);
        setShowOverpaymentDialog(true);
        return;
      }
    }

    commitPayment(newTx);
  };

  const stats = [
    { label: 'Total Collectible', value: formatCurrency(totalCollectible), icon: TrendingUp, color: 'text-[#1A56DB]', bg: 'bg-blue-50' },
    { label: 'Total Collected', value: formatCurrency(totalCollected), icon: IndianRupee, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'This Month', value: formatCurrency(collectedThisMonth), icon: TrendingDown, color: 'text-[#F97316]', bg: 'bg-orange-50' },
    { label: 'Defaulters', value: String(defaulters.length), icon: Users, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <>
      <PageHeader title="Fee Management" description="Track payments and follow up on defaulters">
        {canAccess(profile.role, 'fees.write') && (
          <Button onClick={() => setShowCollect(true)} className="bg-[#F97316] hover:bg-[#EA580C] text-white">
            <Plus className="w-4 h-4 mr-2" /> Record Payment
          </Button>
        )}
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <span className="label-uppercase text-xs">{s.label}</span>
              <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
            </div>
            <p className="text-xl font-bold text-[#0F172A]">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Defaulters */}
      <Card className="rounded-xl border border-[#E2E8F0]">
        <CardContent className="p-0">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex justify-between items-center bg-[#F8FAFC]">
            <h3 className="font-semibold text-[#0F172A]">Fee Defaulters ({defaulters.length})</h3>
          </div>

          {defaulters.length === 0 ? (
            <div className="p-12 text-center">
              <IndianRupee className="w-8 h-8 mx-auto text-green-500 mb-3 opacity-50" />
              <p className="text-[#0F172A] font-medium">All fees collected! 🎉</p>
              <p className="text-sm text-[#94A3B8]">There are no pending payments.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9] max-h-[600px] overflow-y-auto">
              {defaulters.map(s => (
                <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 hover:bg-[#F8FAFC] transition-colors">
                  <div className="flex-1">
                    <Link href={`/students/${s.id}`}>
                      <p className="text-sm font-semibold text-[#0F172A] hover:text-[#1A56DB]">{s.full_name}</p>
                    </Link>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{s.batch_name}</p>
                    <div className="flex gap-4 mt-2 text-xs">
                      <span className="text-[#475569]">Total: <span className="font-medium text-[#0F172A]">{formatCurrency(s.total_fee)}</span></span>
                      <span className="text-[#475569]">Paid: <span className="font-medium text-green-600">{formatCurrency(s.fee_paid)}</span></span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-red-600">Due Amount</p>
                      <span className="text-lg font-bold text-red-600 leading-none">{formatCurrency(s.fee_due)}</span>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => handleCopyReminder(s)}>
                        <Copy className="w-3.5 h-3.5 mr-1" /> WhatsApp
                      </Button>
                      <Button size="sm" className="flex-1 sm:flex-none bg-[#1A56DB] hover:bg-[#1245B4] text-white" onClick={() => { setSelectedStudentId(s.id); setShowCollect(true); }}>
                        <IndianRupee className="w-3.5 h-3.5 mr-1" /> Pay
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Record Payment Drawer */}
      <Sheet open={showCollect} onOpenChange={(open) => { setShowCollect(open); if (!open) setSelectedStudentId(''); }}>
        <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0">
          <SheetHeader className="p-4 border-b border-[#E2E8F0]"><SheetTitle>Record Payment</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <form id="payment-form" onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <Label>Student *</Label>
                <Select name="student_id" value={selectedStudentId} onValueChange={(v) => { if (v) setSelectedStudentId(v); }} required>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select student" /></SelectTrigger>
                  <SelectContent>
                    {students.filter(s => s.is_active).map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Amount (₹) *</Label>
                <Input name="amount" type="number" required min={1} placeholder="5000" className="mt-1" />
                {selectedStudentId && (
                  <p className="text-xs text-[#94A3B8] mt-1">
                    Due: {formatCurrency(Math.max(0, (students.find(s => s.id === selectedStudentId)?.total_fee || 0) - getStudentFeePaid(selectedStudentId)))}
                  </p>
                )}
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select name="payment_method" defaultValue="cash">
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select method" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Reference / Transaction ID</Label><Input name="reference_id" placeholder="UPI123456" className="mt-1" /></div>
              <div><Label>Date</Label><Input name="payment_date" type="date" defaultValue={new Date().toISOString().split('T')[0]} className="mt-1" /></div>
              <div><Label>Notes</Label><Textarea name="notes" placeholder="Optional notes..." className="mt-1" /></div>
            </form>
          </div>
          <SheetFooter className="p-4 border-t border-[#E2E8F0] mt-auto">
            <Button type="submit" form="payment-form" className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white">
              <IndianRupee className="w-4 h-4 mr-2" /> Record Payment
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Overpayment Dialog */}
      <AlertDialog open={showOverpaymentDialog} onOpenChange={setShowOverpaymentDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-amber-600">Overpayment Warning</AlertDialogTitle>
            <AlertDialogDescription>
              This payment will result in an overpayment of <strong className="text-[#0F172A]">{formatCurrency(overpaymentAmount)}</strong>. 
              The student&apos;s total due will show as ₹0. Do you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setPendingPayment(null); setShowOverpaymentDialog(false); }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pendingPayment) commitPayment(pendingPayment); }} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
              Yes, Record Payment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
