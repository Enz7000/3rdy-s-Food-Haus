'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/services/auth';

export function useAuth() {
  const { user, isAuthenticated, isHydrated, login, register, logout, updateProfile } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isHydrated) {
    return {
      user: null,
      isAuthenticated: false,
      isLoading: true,
      login,
      register,
      logout,
      updateProfile,
    };
  }

  return {
    user,
    isAuthenticated,
    isLoading: false,
    login,
    register,
    logout,
    updateProfile,
  };
}

export function useRequireAuth(redirectTo: string = '/login') {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setShouldRender(true);
      if (!isAuthenticated && pathname !== redirectTo) {
        router.push(`${redirectTo}?callbackUrl=${encodeURIComponent(pathname)}`);
      }
    }
  }, [isLoading, isAuthenticated, pathname, router, redirectTo]);

  if (isLoading || !shouldRender) {
    return { isAuthenticated: false, isLoading: true };
  }

  return { isAuthenticated, isLoading: false };
}

export function useRequireAdmin(redirectTo: string = '/') {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setShouldRender(true);
      if (!isAuthenticated || user?.role !== 'admin') {
        router.push(`${redirectTo}?callbackUrl=${encodeURIComponent(pathname)}`);
      }
    }
  }, [isLoading, isAuthenticated, user, pathname, router, redirectTo]);

  if (isLoading || !shouldRender) {
    return { isAdmin: false, isLoading: true };
  }

  return { isAdmin: isAuthenticated && user?.role === 'admin', isLoading: false };
}