'use client';

import { usePathname } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { MobileCartBar } from '@/components/MobileCartBar';
import { Toaster } from '@/components/ui/Toast';

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Navigation />}
      <main id="main-content" className="flex-1 pt-16">
        {children}
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <CartDrawer />}
      {!isAdminRoute && <MobileCartBar />}
      {!isAdminRoute && <Toaster />}
    </>
  );
}
