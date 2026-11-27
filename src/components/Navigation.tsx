'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Menu, X, ShoppingCart, User, LogOut, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useCartCount } from '@/hooks/useCart';
import { Button } from '@/components/ui/Button';
import { Image } from '@/components/ui/Image';
import { GlassCard } from '@/components/GlassCard';

export function Navigation() {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { count: cartCount, isHydrated: cartHydrated } = useCartCount();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const glassVariant = scrolled ? 'glass-strong' : 'glass';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const normalizedPathname = pathname.replace(/\/$/, '') || '/';
  const activeLinkId = `nav-${normalizedPathname === '/' ? 'home' : normalizedPathname.replace('/', '')}`;
  const targetId = activeLinkId;
  const [indicator, setIndicator] = useState({ x: 0, y: 0, width: 0, height: 0 });

  const measureIndicator = useCallback(() => {
    const container = linksRef.current;
    const target = document.getElementById(targetId);
    if (!container || !target) {
      setIndicator({ x: 0, y: 0, width: 0, height: 0 });
      return;
    }
    const rect = target.getBoundingClientRect();
    const cRect = container.getBoundingClientRect();
    setIndicator({
      x: rect.left - cRect.left,
      y: rect.top - cRect.top,
      width: rect.width,
      height: rect.height,
    });
  }, [targetId]);

  useEffect(() => {
    measureIndicator();
    const raf = requestAnimationFrame(measureIndicator);
    return () => cancelAnimationFrame(raf);
  }, [targetId, isAuthenticated, user?.role, measureIndicator]);

  useEffect(() => {
    const handleResize = () => measureIndicator();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [measureIndicator]);

  useEffect(() => {
    if ('fonts' in document) {
      document.fonts.ready.then(() => measureIndicator());
    }
  }, [measureIndicator]);

  const handleEscape = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape' && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [handleEscape]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const isLinkActive = (href: string) => {
    const normalizedHref = href.replace(/\/$/, '') || '/';
    return normalizedPathname === normalizedHref;
  };

  const navLinks = [
    { href: '/', label: 'Home', id: 'nav-home' },
    { href: '/about', label: 'About Us', id: 'nav-about' },
    { href: '/contact', label: 'Contact', id: 'nav-contact' },
  ];

  const customerLinks = [
    { href: '/menu', label: 'Menu', id: 'nav-menu' },
    { href: '/orders', label: 'My Orders', id: 'nav-orders' },
    { href: '/pickup', label: 'Pickup Info', id: 'nav-pickup' },
    { href: '/settings', label: 'Settings', id: 'nav-settings' },
  ];

  const adminLinks = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Orders' },
    { href: '/admin/menu', label: 'Menu Management' },
    { href: '/admin/messages', label: 'Messages' },
    { href: '/admin/settings', label: 'Settings' },
  ];

  const NavLink = ({
    href,
    id,
    children,
    className,
  }: {
    href: string;
    id: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <Link
      id={id}
      href={href}
      className={cn(
        'px-4 py-2 rounded-full text-caption transition-all border-transparent',
        isLinkActive(href)
          ? 'text-ink-900 font-semibold'
          : 'text-text-secondary font-medium hover:text-text-primary hover:bg-surface/50',
        className,
      )}
    >
      {children}
    </Link>
  );

  const navContent = (
    <GlassCard
      variant={glassVariant}
      className={cn(
        'rounded-full p-1.5 md:p-2.5 flex items-center justify-between relative overflow-hidden',
        scrolled ? 'shadow-soft-lg' : '',
      )}
      ref={navRef}
    >
      <div className="relative z-10 flex items-center gap-2.5">
        <Link href="/" className="flex items-center gap-2" aria-label="3RDY'S Food House Home">
          <Image src="logo.png" alt="" width={36} height={36} className="rounded-xl" priority />
          <span className="font-display font-semibold text-heading-sm text-text-primary hidden sm:block">
            3RDY'S Food House
          </span>
        </Link>
      </div>

      <div
        ref={linksRef}
        className="relative z-10 hidden md:flex items-center gap-0.5"
      >
        <motion.div
          style={{ pointerEvents: 'none' }}
          initial={{
            x: indicator.x,
            y: indicator.y,
            width: indicator.width,
            height: indicator.height,
          }}
          animate={{
            x: indicator.x,
            y: indicator.y,
            width: indicator.width,
            height: indicator.height,
          }}
          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 700, damping: 45 }}
          className={cn(
            'absolute left-0 top-0 rounded-full -z-10 transition-all isolate',
            scrolled ? 'bg-primary-700/90' : 'bg-primary-600 shadow-soft',
          )}
        />

        {(!isAuthenticated || user?.role !== 'admin') && navLinks.map((link) => (
          <NavLink key={link.href} href={link.href} id={link.id}>
            {link.label}
          </NavLink>
        ))}

        {isAuthenticated && user?.role === 'customer' && (
          <>
            {customerLinks.map((link) => (
              <NavLink key={link.href} href={link.href} id={link.id}>
                {link.label}
              </NavLink>
            ))}

            <Link
              id="nav-cart"
              href="/cart"
              className={cn(
                'relative p-2.5 rounded-full text-text-secondary hover:text-text-primary hover:bg-surface/50 transition-colors border-transparent',
                isLinkActive('/cart')
                  ? 'text-ink-900 font-semibold'
                  : 'text-text-secondary font-medium',
              )}
              aria-label={`Cart ${cartCount > 0 ? `with ${cartCount} items` : 'empty'}`}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-champagne text-ink-900 text-[10px] font-bold min-w-[18px] h-5 rounded-full flex items-center justify-center px-1.5">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>
          </>
        )}

        {isAuthenticated && user?.role === 'admin' && (
          <Link
            id="nav-admin"
            href="/admin"
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-full text-caption font-medium transition-colors border-transparent',
              isLinkActive('/admin')
                ? 'text-ink-900 font-semibold'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface/50',
            )}
          >
            <LayoutDashboard className="h-4 w-4" />
            Admin
          </Link>
        )}
      </div>

      <div className="relative z-10 hidden md:flex items-center gap-2.5">
        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-surface/60 transition-colors"
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-white/60">
                <User className="h-4 w-4 text-primary-600" />
              </div>
              <span className="font-medium text-text-primary hidden sm:block">{user?.name}</span>
            </button>
            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="absolute right-0 mt-2 w-56 glass-strong rounded-2xl overflow-hidden py-1 border border-white/60 shadow-soft-lg"
                >
                  <div className="px-4 py-3 border-b border-white/60">
                    <p className="text-body font-medium text-text-primary">{user?.name}</p>
                    <p className="text-body-xs text-text-secondary">{user?.email}</p>
                    <span className={cn('inline-block mt-1.5 text-caption px-2 py-0.5 rounded-full', user?.role === 'admin' ? 'bg-primary/10 text-primary-600 border border-primary/20' : 'bg-surface/60 text-text-secondary')}>
                      {user?.role}
                    </span>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="w-full px-4 py-2.5 text-left text-body-sm text-text-primary hover:bg-surface/60 transition-colors flex items-center gap-2"
                  >
                    <User className="h-4 w-4 text-primary-600" />
                    Settings
                  </Link>
                  <button
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-body-sm text-error hover:bg-error/10 transition-colors flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <Link href="/login" className="btn-gold px-4 py-2 text-sm">
            Log In
          </Link>
        )}
      </div>

      <button
        className="md:hidden p-2.5 rounded-full hover:bg-surface/60 transition-colors"
        onClick={() => setMobileMenuOpen(true)}
        aria-label="Open menu"
        aria-expanded={mobileMenuOpen}
      >
        <Menu className="h-5 w-5 text-text-primary" />
      </button>
    </GlassCard>
  );

  if (isLoading || !cartHydrated) {
    return (
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-[1180px] mx-auto">
        {navContent}
      </nav>
    );
  }

  return (
    <>
      <nav
        className={cn(
          'fixed top-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-[1180px] mx-auto transition-all duration-300 ease-out',
          scrolled ? 'glass-strong shadow-soft-lg' : 'glass',
        )}
      >
        {navContent}
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 md:hidden bg-ink/80 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 h-full z-50 w-full max-w-md glass-strong rounded-none overflow-hidden flex flex-col border-l border-white/60 shadow-soft-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-white/60 flex items-center justify-between">
                <span className="font-display font-semibold text-heading-sm text-text-primary">Menu</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-surface/60 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5 text-text-primary" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-5 space-y-1">
                {(!isAuthenticated || user?.role !== 'admin') && navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'block px-4 py-3 rounded-xl text-body font-medium transition-colors',
                      isLinkActive(link.href)
                        ? 'bg-primary/50 text-primary-600'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface/50',
                    )}
                  >
                    {link.label}
                  </Link>
                ))}

                {isAuthenticated && user?.role === 'customer' && (
                  <>
                    <div className="pt-3 border-t border-white/60" />
                    {customerLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          'block px-4 py-3 rounded-xl text-body font-medium transition-colors',
                          isLinkActive(link.href)
                            ? 'bg-primary/50 text-primary-600'
                            : 'text-text-secondary hover:text-text-primary hover:bg-surface/50',
                        )}
                      >
                        {link.label}
                      </Link>
                    ))}

                    <Link
                      href="/cart"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-body font-medium text-text-secondary hover:text-text-primary hover:bg-surface/50 transition-colors"
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Cart
                      {cartCount > 0 && (
                        <span className="ml-auto bg-champagne text-ink-900 text-[10px] font-bold min-w-[18px] h-5 rounded-full flex items-center justify-center px-1.5">
                          {cartCount > 9 ? '9+' : cartCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}

                {isAuthenticated && user?.role === 'admin' && (
                  <>
                    <div className="pt-3 border-t border-white/60" />
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-4 py-3 rounded-xl text-body font-medium text-primary-600 hover:bg-primary/50 transition-colors flex items-center gap-2"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  </>
                )}

                <div className="pt-3 border-t border-white/60" />
                {isAuthenticated ? (
                  <button
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
                    className="w-full px-4 py-3 rounded-xl text-body font-medium text-error hover:bg-error/10 transition-colors flex items-center gap-3"
                  >
                    <LogOut className="h-5 w-5" />
                    Logout
                  </button>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center px-4 py-3 rounded-xl text-body font-medium btn-gold text-ink-900"
                  >
                    Log In
                  </Link>
                )}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
