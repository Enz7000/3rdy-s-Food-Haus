'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useAvailableDishes } from '@/services/menu';
import { useCart } from '@/hooks/useCart';
import { toast } from '@/components/ui/Toast';
import { Image } from '@/components/ui/Image';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Dish } from '@/types';

const STEP_DEG = 16;
const AUTOPLAY_MS = 5000;
const RESUME_IDLE_MS = 3000;
const DRAG_THRESHOLD = 50;

const TINT_COLORS = ['#E3D8FA', '#CDB8F5', '#F3E6FA'];

const OBJECT_POSITION: Record<string, string> = {
  'sizzling-signature-platter.jpg': 'center',
  'sizzling-crispy-sisig-bagnet.jpg': 'center',
  'pork-sisig.jpg': 'center',
  'pork-sisig-grilled-pork-chop.jpg': 'center',
  'pork-sisig-chicken.jpg': 'center',
  'pork-sisig-chicharon-bulaklak.jpg': 'center',
  'palabok-overload.jpg': 'center',
  'beef-mami-overload.jpg': 'center',
  'chicharon-bulaklak.jpg': 'center',
  'fluffy-mango-float.jpg': 'center',
  'deep-fried-whole-bangus.jpg': 'center',
  'giant-special-tapioca.jpg': 'center',
  'grilled-bbq-pork-chop.jpg': 'center',
  'grilled-pork-belly-liempo.jpg': 'center',
};

function getSlot(index: number, active: number, total: number, visibleCount: number, isMobile: boolean) {
  if (total === 0) return null;
  let offset = index - active;
  while (offset > total / 2) offset -= total;
  while (offset <= -total / 2) offset += total;

  const abs = Math.abs(offset);
  const visible = abs <= visibleCount;
  const angle = (offset * STEP_DEG * Math.PI) / 180;
  const depth = visible ? 1 - Math.cos(Math.abs(angle)) : 1.5;

  const orbitX = isMobile ? 120 : 230;
  const orbitY = isMobile ? 90 : 140;
  const orbitZ = isMobile ? -180 : -300;

  return {
    offset,
    visible,
    x: Math.sin(angle) * orbitX,
    y: -depth * orbitY,
    z: depth * orbitZ,
    scale: visible ? 1 - depth * 0.35 : 0.45,
    opacity: visible ? Math.max(0.55, 1 - depth * 0.55) : 0,
    blur: visible ? depth * 3 : 8,
    rotateX: visible ? depth * 10 : 0,
    zIndex: visible ? 30 - abs : 0,
  };
}

interface OrbitCarouselProps {
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
}

export function OrbitCarousel({ activeIndex, onActiveIndexChange }: OrbitCarouselProps) {
  const { dishes, isHydrated } = useAvailableDishes();
  const { addItem } = useCart();
  const reduced = useReducedMotion();
  const [autoplay, setAutoplay] = useState(!reduced && dishes.length > 1);
  const [hovered, setHovered] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' && window.innerWidth < 768);
  const visibleCount = 0;

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerRef = useRef<{ startX: number; x: number } | null>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  const activeDish = dishes[activeIndex];
  const tint = TINT_COLORS[activeIndex % TINT_COLORS.length];

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const clearIdle = useCallback(() => {
    if (idleRef.current) clearTimeout(idleRef.current);
    idleRef.current = null;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resumeAutoplay = useCallback(() => {
    clearIdle();
    if (reduced || !autoplay || dishes.length <= 1 || hovered || interacting) return;
    clearTimer();
    timerRef.current = setTimeout(() => {
      onActiveIndexChange((activeIndex + 1) % dishes.length);
    }, AUTOPLAY_MS);
  }, [reduced, autoplay, dishes.length, hovered, interacting, clearTimer, clearIdle, activeIndex, onActiveIndexChange]);

  useEffect(() => {
    if (dishes.length === 0) return;
    clearTimer();
    if (!reduced && autoplay && !hovered && !interacting) {
      timerRef.current = setTimeout(() => {
        onActiveIndexChange((activeIndex + 1) % dishes.length);
      }, AUTOPLAY_MS);
    }
    return clearTimer;
  }, [activeIndex, dishes, reduced, autoplay, hovered, interacting, clearTimer, onActiveIndexChange]);

  const announce = useCallback((dish: Dish | undefined) => {
    if (!liveRef.current || !dish) return;
    liveRef.current.textContent = `Now featuring ${dish.name}, ${formatCurrency(dish.price)}`;
  }, []);

  useEffect(() => {
    announce(activeDish);
  }, [activeDish, announce]);

  const goTo = useCallback((index: number, dir: 'next' | 'prev' | null = null) => {
    if (dishes.length === 0 || index === activeIndex || animating) return;
    setAnimating(true);
    setInteracting(true);
    setDirection(dir);
    clearTimer();
    clearIdle();
    onActiveIndexChange(index);
    idleRef.current = setTimeout(() => {
      setAnimating(false);
      setInteracting(false);
      setDirection(null);
    }, 400);
  }, [activeIndex, dishes.length, clearTimer, clearIdle, onActiveIndexChange, animating]);

  const next = useCallback(() => goTo((activeIndex + 1) % dishes.length, 'next'), [activeIndex, dishes.length, goTo]);
  const prev = useCallback(() => goTo((activeIndex - 1 + dishes.length) % dishes.length, 'prev'), [activeIndex, dishes.length, goTo]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (reduced) return;
    setInteracting(true);
    clearTimer();
    clearIdle();
    pointerRef.current = { startX: e.clientX, x: e.clientX };
  }, [reduced, clearTimer, clearIdle]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!pointerRef.current) return;
    pointerRef.current.x = e.clientX;
  }, []);

  const handlePointerUp = useCallback(() => {
    if (!pointerRef.current) return;
    const dx = pointerRef.current.x - pointerRef.current.startX;
    pointerRef.current = null;
    if (Math.abs(dx) > DRAG_THRESHOLD) {
      dx > 0 ? prev() : next();
    } else {
      setInteracting(false);
    }
  }, [next, prev]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (reduced) return;
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    },
    [reduced, prev, next],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!isHydrated) return null;
  if (dishes.length === 0) return null;

  return (
    <div
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        'relative mx-auto min-h-[520px] md:min-h-[640px] overflow-hidden',
        isMobile ? 'w-full max-w-none' : 'w-full max-w-[760px]',
      )}
    >
      <div aria-live="polite" aria-atomic="true" className="sr-only" ref={liveRef} />

      <div className="absolute inset-0 -z-20 overflow-hidden">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="blob"
            style={{
              width: i === 0 ? '520px' : i === 1 ? '420px' : '340px',
              height: i === 0 ? '520px' : i === 1 ? '420px' : '340px',
              top: i === 0 ? '-10%' : i === 1 ? '40%' : '10%',
              left: i === 0 ? '-8%' : i === 1 ? '55%' : '45%',
              backgroundColor: i === 0 ? '#E3D8FA' : i === 1 ? '#CDB8F5' : '#F3E6FA',
            }}
            animate={{
              x: i === 0 ? 0 : i === 1 ? 24 : -20,
              y: i === 0 ? 0 : i === 1 ? -16 : 12,
            }}
            transition={{
              duration: i === 0 ? 8 : i === 1 ? 10 : 7,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 rounded-full"
        style={{
          width: isMobile ? 320 : 460,
          height: isMobile ? 320 : 460,
          backgroundColor: tint,
          filter: 'blur(96px)',
          opacity: 0.5,
        }}
        animate={{
          opacity: [0.45, 0.65, 0.45],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
      />

      <div className="relative z-10 w-full flex items-center justify-center" style={{ perspective: isMobile ? 800 : 1200, transformStyle: 'preserve-3d' }}>
        {dishes.map((dish, index) => {
          const slot = getSlot(index, activeIndex, dishes.length, visibleCount, isMobile);
          if (!slot) return null;

          return (
            <AnimatePresence key={dish.id}>
              {slot.visible && (
                <div
                  key={dish.id}
                  onClick={() => (slot.offset === 0 ? null : goTo(index))}
                  style={{
                    pointerEvents: slot.visible ? 'auto' : 'none',
                    zIndex: slot.zIndex,
                    willChange: 'transform',
                  }}
                  className={cn(
                    'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                    'w-64 md:w-96 flex-shrink-0 flex flex-col items-center gap-4',
                  )}
                  tabIndex={slot.visible ? 0 : -1}
                  role="radio"
                  aria-checked={slot.offset === 0}
                  aria-label={dish.name}
                >
                  <motion.div
                    initial={{
                      x: direction === 'next' ? 120 : direction === 'prev' ? -120 : 0,
                      scale: direction ? 0.1 : 1,
                      opacity: direction ? 0.5 : 1,
                    }}
                    animate={{ x: 0, scale: 1, opacity: 1 }}
                    exit={{
                      x: direction === 'next' ? -120 : direction === 'prev' ? 120 : 0,
                      scale: 0.1,
                      opacity: 0.5,
                    }}
                    transition={{
                      duration: reduced ? 0 : 0.4,
                      ease: [0.25, 0.1, 0.25, 1],
                    }}
                    className="flex flex-col items-center w-full"
                  >
                    <motion.div
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="relative w-48 h-48 md:w-96 md:h-96 rounded-full overflow-hidden border border-white/60 bg-white/20 plate-ring shadow-soft"
                    >
                      <Image
                        src={dish.image}
                        alt={dish.name}
                        fill
                        className="object-cover"
                        style={{ objectPosition: OBJECT_POSITION[dish.image] ?? 'center' }}
                        sizes="(max-width: 768px) 260px, 400px"
                        priority={slot.offset === 0}
                      />
                    </motion.div>
                    {slot.offset === 0 && (
                      <>
                        <motion.div
                          initial={{ y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: 10, opacity: 0 }}
                          transition={{ duration: 0.25, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                          className="mt-4 flex flex-col items-center gap-1.5 text-center px-3"
                        >
                          <span className="text-body-xs font-medium text-text-secondary bg-white/70 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/60">
                            {dish.category}
                          </span>
                          <motion.p
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 10, opacity: 0 }}
                            transition={{ duration: 0.25, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
                            className="text-text-secondary text-xs md:text-sm leading-relaxed max-w-xs"
                          >
                            {dish.description}
                          </motion.p>
                        </motion.div>
                      </>
                    )}
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          );
        })}
      </div>

      <div className="absolute inset-0 z-20 flex items-center justify-between px-4 pointer-events-none">
        <button
          onClick={(e) => { e.stopPropagation(); prev(); }}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          className={cn(
            'pointer-events-auto p-3 rounded-full glass-strong text-text-primary shadow-soft hover:scale-105 transition-transform flex items-center justify-center',
            'opacity-60 md:opacity-100 hover:opacity-100',
          )}
          aria-label="Previous dish"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); next(); }}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          className={cn(
            'pointer-events-auto p-3 rounded-full glass-strong text-text-primary shadow-soft hover:scale-105 transition-transform flex items-center justify-center',
            'opacity-60 md:opacity-100 hover:opacity-100',
          )}
          aria-label="Next dish"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 pointer-events-auto">
        <button
          onClick={() => {
            setAutoplay((prev) => {
              const nextVal = !prev;
              if (nextVal) resumeAutoplay();
              else clearTimer();
              return nextVal;
            });
          }}
          className="p-2.5 rounded-full glass-strong text-text-secondary hover:text-primary-600 hover:bg-surface/60 transition-colors"
          aria-label={autoplay ? 'Pause autoplay' : 'Play autoplay'}
        >
          {autoplay ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <div className="hidden md:flex flex-col items-center gap-1 text-text-muted text-[10px] uppercase tracking-wider">
          <span className="font-medium text-text-secondary">Featured dish</span>
          <span>{activeIndex + 1} of {dishes.length}</span>
        </div>
      </div>
    </div>
  );
}

export function DishInfoPanel({ dish }: { dish: Dish | null }) {
  const { addItem } = useCart();

  if (!dish) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      key={dish.id}
      className="glass-strong p-6 md:p-8 rounded-2xl shadow-soft-lg border border-white/60"
    >
      <div className="flex items-center gap-2.5 mb-3">
        <Badge variant="subtle" className="text-text-secondary border-transparent bg-white/60">
          {dish.category}
        </Badge>
        <span className="w-1 h-1.5 rounded-full bg-champagne" aria-hidden="true" />
        <span className="text-text-muted text-xs uppercase tracking-wider">Available now</span>
      </div>
      <h3 className="font-display font-bold text-2xl md:text-3xl text-ink mb-2 leading-tight">{dish.name}</h3>
      <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-5">{dish.description}</p>
      <div className="flex items-baseline gap-2 mb-6">
        <span className="text-champagne font-nums font-bold text-xs md:text-sm">₱</span>
        <span className="font-display font-bold text-plum text-lg md:text-xl font-nums tracking-tight">
          {dish.price.toFixed(2)}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Button
          onClick={() => {
            addItem(dish.id);
            toast({ type: 'success', title: 'Added to cart', message: `${dish.name} has been added to your order.` });
          }}
          disabled={!dish.available}
          className="w-full btn-primary"
          aria-label={dish.available ? `Add ${dish.name} to cart` : `${dish.name} is unavailable`}
        >
          Add to Cart
        </Button>
        <Link href="/menu" className="btn-ghost w-full text-sm font-medium">
          View in Menu
        </Link>
      </div>
    </motion.div>
  );
}
