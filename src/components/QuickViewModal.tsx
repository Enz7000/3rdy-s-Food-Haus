'use client';

import { Modal } from '@/components/ui/Modal';
import { Image } from '@/components/ui/Image';
import { Button } from '@/components/ui/Button';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';
import type { Dish } from '@/types';

interface QuickViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  dish: Dish | null;
}

export function QuickViewModal({ isOpen, onClose, dish }: QuickViewModalProps) {
  const { items, addItem, updateQuantity } = useCart();
  const cartItem = dish ? items.find((item) => item.dishId === dish.id) : null;
  const quantity = cartItem?.quantity || 0;
  const inCart = quantity > 0;

  if (!dish) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={dish.name}
      size="md"
      showCloseButton={true}
    >
      <div className="glass-strong p-6 md:p-8 rounded-2xl shadow-soft-lg border border-white/60">
        <div className="aspect-[4/3] rounded-xl overflow-hidden border border-white/60 mb-4 shadow-soft">
          <Image
            src={dish.image}
            alt={dish.name}
            fill
            className="object-cover"
            priority
          />
        </div>

        <div className="space-y-3">
          <p className="text-text-muted text-base">{dish.description}</p>

          <div className="flex items-baseline gap-2 pt-4 border-t border-white/60">
            <span className="text-champagne font-nums font-bold text-xs">₱</span>
            <span className="font-display font-bold text-plum text-2xl font-nums">{dish.price.toFixed(2)}</span>
            {inCart ? (
              <QuantityStepper
                quantity={quantity}
                onChange={(q) => updateQuantity(dish.id, q)}
              />
            ) : (
              <Button
                onClick={() => { addItem(dish.id); onClose(); }}
                disabled={!dish.available}
                className="w-auto"
              >
                Add to Cart
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
