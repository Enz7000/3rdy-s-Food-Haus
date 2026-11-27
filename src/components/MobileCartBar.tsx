'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';

export function MobileCartBar() {
  const { itemCount, isHydrated, openCart, formattedSubtotal } = useCart();
  const pathname = usePathname();

  if (!isHydrated || itemCount === 0) return null;

  const normalizedPathname = pathname.replace(/\/$/, '') || '/';
  if (!normalizedPathname.startsWith('/menu') && normalizedPathname !== '/cart') return null;

  return (
    <Link
      href="/cart"
      className={cn(
        'fixed bottom-0 left-0 right-0 md:hidden z-40 glass-strong p-3 border-t border-white/60 shadow-soft-lg slide-up',
        'animate-slide-up',
      )}
      onClick={openCart}
    >
      <div className="container-custom flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShoppingCart className="h-6 w-6 text-primary-600" />
          <div>
            <p className="font-medium text-text-secondary text-sm">Cart · {formattedSubtotal}</p>
            <p className="text-xs text-text-muted">{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <svg className="h-5 w-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
