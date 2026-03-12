'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
      }).catch(() => {});
      // Always show success — prevents user enumeration
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#0F172A]">
            <span className="font-medium">Coach</span><span className="font-bold">Stack</span>
          </h1>
        </div>

        <Card className="border border-[#E2E8F0] shadow-sm rounded-xl">
          <CardContent className="p-6">
            {sent ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-[#0F172A] mb-2">Check your email</h2>
                <p className="text-sm text-[#475569] mb-4">
                  We&apos;ve sent a password reset link to <strong>{email}</strong>.
                  Click the link to set a new password.
                </p>
                <a href="/auth/login" className="text-sm text-[#1A56DB] hover:underline">
                  Back to login
                </a>
              </div>
            ) : (
              <>
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-[#0F172A]">Forgot password?</h2>
                  <p className="text-sm text-[#475569]">Enter your email and we&apos;ll send you a reset link</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="email" className="text-sm font-medium text-[#0F172A]">Email Address</Label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                      <Input
                        id="email"
                        type="email"
                        required
                        placeholder="rajesh@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white"
                  >
                    {loading ? 'Sending...' : 'Send reset link'}
                  </Button>
                </form>

                <div className="text-center mt-4">
                  <a href="/auth/login" className="inline-flex items-center text-sm text-[#475569] hover:text-[#1A56DB]">
                    <ArrowLeft className="w-3 h-3 mr-1" /> Back to login
                  </a>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
