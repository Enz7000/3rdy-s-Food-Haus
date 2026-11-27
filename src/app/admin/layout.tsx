'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Utensils, Settings, MessageSquare, LogOut, Users, BarChart3 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { Image } from '@/components/ui/Image';

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/menu', label: 'Menu Management', icon: Utensils },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass p-4 rounded-xl border border-white/60 shadow-soft">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="glass-nav sticky top-0 z-40 border-b border-white/40 backdrop-blur-sm">
        <div className="container-custom h-16 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3" aria-label="Admin Dashboard Home">
            <Image src="logo.png" alt="" width={36} height={36} className="rounded-xl plate-ring shadow-soft" priority />
            <span className="font-display font-semibold text-ink text-lg">3RDY'S Admin</span>
          </Link>

          <nav className="flex items-center gap-2" aria-label="Admin navigation">
            {adminLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors border border-transparent',
                  pathname === link.href
                    ? 'bg-primary-50 text-primary-600 border-primary/20'
                    : 'text-text-muted hover:text-primary-600 hover:bg-white/50 hover:border-white/40'
                )}
                aria-current={pathname === link.href ? 'page' : undefined}
              >
                <link.icon className="h-5 w-5" />
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-sm text-text-secondary hidden sm:block">{user?.name}</span>
            <Button variant="ghost" size="sm" onClick={() => { logout(); router.push('/'); }}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container-custom py-8" id="main-content">
        {children}
      </main>
    </div>
  );
}
