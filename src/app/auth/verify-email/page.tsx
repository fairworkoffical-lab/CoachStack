'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Mail, ArrowLeft } from 'lucide-react';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const [cooldown, setCooldown] = useState(0);
  const [resent, setResent] = useState(false);

  // Check if already verified — redirect to dashboard
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email_confirmed_at) {
        window.location.href = '/';
      }
    });
  }, []);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = useCallback(async () => {
    if (cooldown > 0 || !email) return;
    const supabase = createClient();
    await supabase.auth.resend({
      type: 'signup',
      email,
    });
    setCooldown(60);
    setResent(true);
  }, [cooldown, email]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#0F172A]">
            <span className="font-medium">Coach</span><span className="font-bold">Stack</span>
          </h1>
        </div>

        <Card className="border border-[#E2E8F0] shadow-sm rounded-xl">
          <CardContent className="p-8 text-center">
            {/* Large envelope icon */}
            <div className="w-16 h-16 rounded-full bg-[#EFF6FF] flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-[#1A56DB]" />
            </div>

            <h2 className="text-xl font-bold text-[#0F172A] mb-2">Check your inbox</h2>
            <p className="text-sm text-[#475569] mb-1">
              We&apos;ve sent a verification link to
            </p>
            {email && (
              <p className="text-sm font-semibold text-[#0F172A] mb-4">
                {email}
              </p>
            )}
            <p className="text-sm text-[#475569] mb-6">
              Click the link to activate your free trial.
            </p>

            {resent && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-green-600">✅ Verification email sent again!</p>
              </div>
            )}

            <Button
              variant="ghost"
              onClick={handleResend}
              disabled={cooldown > 0}
              className="w-full mb-3"
            >
              {cooldown > 0 ? `Resend email in ${cooldown}s` : 'Resend verification email'}
            </Button>

            <a
              href="/auth/signup"
              className="inline-flex items-center text-sm text-[#475569] hover:text-[#1A56DB]"
            >
              <ArrowLeft className="w-3 h-3 mr-1" />
              Wrong email? Go back
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="skeleton w-96 h-64 rounded-xl" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
