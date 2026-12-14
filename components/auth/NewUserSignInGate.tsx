'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function NewUserSignInGate() {
  const router = useRouter();

  useEffect(() => {
    try {
      const signedIn = localStorage.getItem('dhandagrow_signed_in');
      if (!signedIn) {
        router.replace('/sign-in');
      }
    } catch {}
  }, [router]);

  return null;
}
