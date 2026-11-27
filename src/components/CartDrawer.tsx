'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/hooks/useCart';
import { useSettingsStore } from '@/services/settings';
import { formatCurrency } from '@/lib/utils';
import { Image } from '@/components/ui/Image';
import { Button } from '@/components/ui/Button';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { cn } from '@/lib/utils';

export function CartDrawer() {
  const { items, isOpen, isHydrated, subtotal, removeItem, updateQuantity, closeCart, clearCart } = useCart();
  const { settings } = useSettingsStore();

  if (!isHydrated) return null;

  const downpayment = Math.round(subtotal * (settings.downpaymentPercentage / 100) * 100) / 100;
  const balance = subtotal - downpayment;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm"
          onClick={closeCart}
          aria-hidden="true"
        />
      )}
      {isOpen && (
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md glass-strong p-6 shadow-soft-lg flex flex-col"
          role="dialog"
          aria-label="Shopping cart"
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-semibold text-lg text-ink">Your Cart</h2>
            <button
              onClick={closeCart}
              className="p-2 rounded-full hover:bg-surface/60 transition-colors"
              aria-label="Close cart"
            >
              <X className="h-6 w-6 text-text-secondary" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <svg className="h-16 w-16 text-muted/40 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <p className="font-medium text-text-secondary">Your cart is empty</p>
                <p className="text-text-muted/70 text-sm mt-1">Add some delicious meals to get started</p>
                <Link href="/menu" onClick={closeCart} className="mt-6 btn-primary">
                  Browse Menu
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.dishId} className="flex gap-4 p-3 bg-surface/50 rounded-2xl border border-white/60">
                    <Image
                      src={item.dish.image}
                      alt={item.dish.name}
                      width={72}
                      height={72}
                      className="w-20 h-20 rounded-xl object-cover flex-shrink-0 plate-ring"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-text-secondary truncate">{item.dish.name}</h3>
                      <p className="font-nums font-bold text-plum mt-1">{formatCurrency(item.dish.price)}</p>
                      <QuantityStepper
                        quantity={item.quantity}
                        onChange={(q) => updateQuantity(item.dishId, q)}
                        className="mt-3"
                      />
                    </div>
                    <button
                      onClick={() => removeItem(item.dishId)}
                      className="p-2 rounded-full hover:bg-error/10 text-muted hover:text-error transition-colors flex-shrink-0"
                      aria-label={`Remove ${item.dish.name}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}

                <div className="border-t border-white/60 pt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Subtotal</span>
                    <span className="font-medium text-text-secondary">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Downpayment ({settings.downpaymentPercentage}%)</span>
                    <span className="font-medium text-text-secondary">{formatCurrency(downpayment)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Balance (at pickup)</span>
                    <span className="font-medium text-text-secondary">{formatCurrency(balance)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-ink pt-2 border-t border-white/60">
                    <span>Total</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="space-y-3">
              <Link href="/checkout" onClick={closeCart} className="block">
                <Button className="w-full" size="lg">
                  Proceed to Checkout
                </Button>
              </Link>
              <button
                onClick={clearCart}
                className="w-full text-sm text-text-muted hover:text-error hover:bg-error/5 transition-colors"
              >
                Clear Cart
              </button>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
