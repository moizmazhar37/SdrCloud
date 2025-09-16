'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut as authSignOut, AuthUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((authUser) => {
      setUser(authUser);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signOut = async () => {
    authSignOut();
    router.push('/login');
  };

  return {
    user,
    isLoading,
    signOut
  };
}