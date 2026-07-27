'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/db/services';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    authService.getCurrentUser().then((user) => {
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    });
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#04060b] text-gray-400">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-600 border-t-transparent" />
        <span className="text-sm font-semibold tracking-wider uppercase text-gray-500">
          Loading OracleScreen Workspace...
        </span>
      </div>
    </div>
  );
}
