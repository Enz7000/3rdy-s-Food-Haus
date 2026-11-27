'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Filter } from 'lucide-react';
import { useAvailableDishes } from '@/services/menu';
import { useCart } from '@/hooks/useCart';
import { FoodCard } from '@/components/FoodCard';
import { QuickViewModal } from '@/components/QuickViewModal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

const CATEGORIES = ['All', 'Sizzling', 'Noodles', 'Appetizers', 'Desserts', 'Mains', 'Drinks'];

const LoadingSkeleton = () => (
  <div className="container-custom py-12">
    <div className="mb-8">
      <div className="h-8 bg-muted/30 animate-pulse rounded w-64 mb-4" />
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.slice(0, 5).map((_, i) => (
          <div key={i} className="h-10 bg-muted/30 animate-pulse rounded-full px-4" />
        ))}
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="glass rounded-2xl overflow-hidden">
          <div className="aspect-[4/3] bg-white/30 animate-pulse rounded-t-2xl" />
          <div className="p-5 space-y-3">
            <div className="h-6 bg-white/30 animate-pulse rounded w-3/4" />
            <div className="h-4 bg-white/30 animate-pulse rounded w-full" />
            <div className="h-4 bg-white/30 animate-pulse rounded w-2/3" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function MenuPage() {
  const { dishes, isHydrated } = useAvailableDishes();
  const { openCart, itemCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDish, setSelectedDish] = useState<any>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });

  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || dish.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const hasFilters = searchQuery.trim() !== '' || selectedCategory !== 'All';

  const measureIndicator = useCallback(() => {
    const container = filterRef.current;
    const active = container?.querySelector<HTMLElement>('[data-active]');
    if (!container || !active) return;
    const rect = active.getBoundingClientRect();
    const cRect = container.getBoundingClientRect();
    setIndicator({ x: rect.left - cRect.left, width: rect.width });
  }, []);

  useEffect(() => {
    measureIndicator();
    const raf = requestAnimationFrame(measureIndicator);
    return () => cancelAnimationFrame(raf);
  }, [selectedCategory, measureIndicator]);

  if (!isHydrated) {
    return (
      <Suspense fallback={<LoadingSkeleton />}>
        <LoadingSkeleton />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <div className="container-custom py-8 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 md:mb-14"
        >
          <h1 className="font-display text-display-lg md:text-4xl font-bold text-plum mb-2">Our Menu</h1>
          <p className="text-text-muted text-lg">
            All {dishes.length} dishes, freshly prepared for pre-order
          </p>
        </motion.div>

        <div className="relative flex-1 max-w-xl mb-8 md:mb-10">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" aria-hidden="true" />
          <Input
            placeholder="Search dishes by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
              aria-label="Clear search"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div ref={filterRef} className="flex gap-2 overflow-x-auto pb-2 mb-8 md:mb-10 scrollbar-hide">
          <motion.div
            initial={{ x: indicator.x, width: indicator.width }}
            animate={{ x: indicator.x, width: indicator.width }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute top-full left-0 h-1 rounded-full bg-primary-600 shadow-soft -mt-0.5 pointer-events-none"
          />
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? dishes.length : dishes.filter((d) => d.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                data-active={active}
                className={cn(
                  'whitespace-nowrap shrink-0 relative px-5 py-2.5 rounded-full text-sm font-medium transition-all border',
                  active
                    ? 'bg-primary-600 text-white border-primary-600 shadow-soft'
                    : 'bg-white/60 border-white/60 text-text-secondary hover:text-text-primary hover:border-primary/50',
                )}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {filteredDishes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-white/50 flex items-center justify-center mx-auto mb-6 border border-white/60">
              <Search className="h-10 w-10 text-text-muted/50" />
            </div>
            {dishes.length === 0 ? (
              <p className="font-medium text-text-secondary text-lg">No dishes available right now</p>
            ) : (
              <>
                <p className="text-text-secondary text-lg">No dishes found matching <span className="font-medium text-text-primary">"{searchQuery}"</span></p>
                <p className="text-text-muted/70 text-sm mt-1">Try a different search term or category</p>
                {hasFilters && (
                  <Button
                    className="mt-6"
                    onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                  >
                    Clear filters
                  </Button>
                )}
              </>
            )}
          </div>
        ) : (
          <motion.div
            initial={false}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
            role="list"
            aria-label="Menu items"
          >
            {filteredDishes.map((dish, index) => (
              <div key={dish.id} onClick={() => setSelectedDish(dish)} className="cursor-pointer">
                <FoodCard dish={dish} index={index} />
              </div>
            ))}
          </motion.div>
        )}

        {filteredDishes.length > 0 && itemCount > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:hidden z-40">
            <Button onClick={openCart} className="w-full btn-primary shadow-soft-lg">
              View Cart ({itemCount} item{itemCount !== 1 ? 's' : ''})
            </Button>
          </div>
        )}

        <QuickViewModal
          isOpen={!!selectedDish}
          onClose={() => setSelectedDish(null)}
          dish={selectedDish}
        />
      </div>
    </Suspense>
  );
}
