'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, ChevronRight } from 'lucide-react';
import { Image } from '@/components/ui/Image';
import { Button } from '@/components/ui/Button';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Dish } from '@/types';
import { Badge } from '@/components/ui/Badge';

interface FoodCardProps {
  dish: Dish;
  index?: number;
}

export function FoodCard({ dish, index = 0 }: FoodCardProps) {
  const { items, addItem, updateQuantity } = useCart();
  const cartItem = items.find((item) => item.dishId === dish.id);
  const quantity = cartItem?.quantity || 0;
  const inCart = quantity > 0;
  const [isZoomed, setIsZoomed] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.5, ease: 'easeOut' }}
      whileHover={{ y: -6 }}
      className={cn(
        'glass rounded-2xl overflow-hidden border border-white/60',
        dish.available ? 'hover:shadow-soft-lg' : 'opacity-95',
      )}
    >
        <div
          className="relative aspect-[4/3] overflow-hidden bg-white/40"
          onClick={() => setIsZoomed(!isZoomed)}
        >
          <Image
            src={dish.image}
            alt={dish.name}
            fill
            className={cn(
              'object-cover transition-transform duration-500 ease-out cursor-zoom-in',
              isZoomed ? 'scale-125' : '',
              dish.available ? '' : 'grayscale-40',
            )}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          />
        {!dish.available && (
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center">
            <span className="bg-error/90 text-white px-4 py-2 rounded-full font-medium text-body-sm">Unavailable</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant="gold" size="sm">{dish.category}</Badge>
        </div>
      </div>

      <div className="p-5 space-y-3">
        <h3 className="font-display font-semibold text-heading-md text-text-primary line-clamp-1 group-hover:text-primary-600 transition-colors">
          {dish.name}
        </h3>
        <p className="text-text-muted text-body-sm line-clamp-2">{dish.description}</p>

        <div className="flex items-center justify-between pt-3 border-t border-white/60">
          <div className="flex items-baseline gap-1">
            <span className="text-champagne font-nums font-bold text-xs">₱</span>
            <span className="font-display font-bold text-plum text-heading-md font-nums">{dish.price.toFixed(2)}</span>
          </div>
          {inCart ? (
            <QuantityStepper
              quantity={quantity}
              onChange={(q) => updateQuantity(dish.id, q)}
            />
          ) : (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                addItem(dish.id);
              }}
              disabled={!dish.available}
              variant="gold"
              size="sm"
              aria-label={dish.available ? `Add ${dish.name} to cart` : `${dish.name} is unavailable`}
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
