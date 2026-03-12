'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Dashboard Error:', error);
    toast.error('An unexpected error occurred.', { 
      description: error.message || 'Please refresh the page.' 
    });
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 border border-red-100">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Something went wrong!</h2>
      <p className="text-[#475569] mb-8 max-w-md mx-auto">
        We encountered an error while trying to load this page. We've been notified and are looking into it.
      </p>
      <div className="flex items-center gap-4">
        <Button onClick={() => window.location.reload()} variant="outline" className="border-[#E2E8F0]">
          Reload Page
        </Button>
        <Button onClick={() => reset()} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white">
          <RefreshCw className="w-4 h-4 mr-2" /> Try again
        </Button>
      </div>
      
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-8 p-4 bg-slate-900 text-slate-300 rounded-lg text-left text-xs font-mono max-w-2xl overflow-auto hidden md:block border border-slate-700">
          <p className="font-bold text-red-400 mb-2">{error.name}: {error.message}</p>
          <pre>{error.stack}</pre>
        </div>
      )}
    </div>
  );
}
