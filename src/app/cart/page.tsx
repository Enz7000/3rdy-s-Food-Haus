'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Trash2, ArrowLeft } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useSettingsStore } from '@/services/settings';
import { formatCurrency } from '@/lib/utils';
import { Image } from '@/components/ui/Image';
import { Button } from '@/components/ui/Button';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export default function CartPage() {
  const { items, subtotal, formattedSubtotal, removeItem, updateQuantity, clearCart, isHydrated } = useCart();
  const { settings } = useSettingsStore();

  const downpayment = Math.round(subtotal * (settings.downpaymentPercentage / 100) * 100) / 100;
  const balance = subtotal - downpayment;

  if (!isHydrated) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-2xl mx-auto">
          <Card padding="lg" className="glass-strong animate-pulse">
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-20 h-20 bg-white/30 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-white/30 rounded w-3/4" />
                    <div className="h-4 bg-white/30 rounded w-1/2" />
                    <div className="h-10 bg-white/30 rounded w-32" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Link href="/menu" className="inline-flex items-center gap-2 text-text-muted hover:text-primary-600 transition-colors mb-4">
          <ArrowLeft className="h-5 w-5" />
          Back to Menu
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">Shopping Cart</h1>
        <p className="text-text-muted">{items.length} item{items.length !== 1 ? 's' : ''} in your cart</p>
      </motion.div>

      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="w-20 h-20 rounded-full bg-white/50 flex items-center justify-center mx-auto mb-6 border border-white/60">
            <svg className="h-10 w-10 text-text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold text-ink mb-2">Your cart is empty</h2>
          <p className="text-text-muted mb-6">Looks like you haven't added any meals yet.</p>
          <Link href="/menu">
            <Button size="lg" className="btn-primary">
              Browse Menu
            </Button>
          </Link>
        </motion.div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2 space-y-4"
            >
              {items.map((item) => (
                <motion.div
                  key={item.dishId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  className="glass p-4 rounded-2xl border border-white/60 flex gap-4 shadow-soft"
                >
                  <Image
                    src={item.dish.image}
                    alt={item.dish.name}
                    width={100}
                    height={100}
                    className="w-24 h-24 rounded-xl object-cover flex-shrink-0 plate-ring"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-text-secondary truncate">{item.dish.name}</h3>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-champagne font-nums font-bold text-xs">₱</span>
                      <span className="font-bold text-plum font-nums">{item.dish.price.toFixed(2)}</span>
                    </div>
                    <QuantityStepper
                      quantity={item.quantity}
                      onChange={(q) => updateQuantity(item.dishId, q)}
                      className="mt-3"
                    />
                  </div>
                  <button
                    onClick={() => removeItem(item.dishId)}
                    className="p-2 rounded-full hover:bg-error/10 text-text-muted hover:text-error transition-colors flex-shrink-0 self-start"
                    aria-label={`Remove ${item.dish.name}`}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </motion.div>
              ))}

              <Button
                variant="ghost"
                onClick={clearCart}
                className="w-full justify-center text-error hover:bg-error/5"
              >
                <Trash2 className="h-5 w-5" />
                Clear Cart
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-1"
            >
              <Card padding="lg" className="glass-strong sticky top-24 border border-white/60 shadow-soft-lg">
                <h2 className="font-display text-xl font-bold text-ink mb-6">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                    <span className="font-medium text-text-secondary">{formattedSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Downpayment ({settings.downpaymentPercentage}%)</span>
                    <span className="font-medium text-text-secondary">{formatCurrency(downpayment)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Balance (pay at pickup)</span>
                    <span className="font-medium text-text-secondary">{formatCurrency(balance)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-ink pt-3 border-t border-white/60">
                    <span>Total</span>
                    <span>{formattedSubtotal}</span>
                  </div>
                </div>

                <Link href="/checkout" className="block">
                  <Button className="w-full" size="lg">
                    Proceed to Checkout
                  </Button>
                </Link>

                <p className="text-xs text-text-muted text-center mt-4">
                  {settings.downpaymentPercentage}% downpayment via GCash or Maya. Remaining balance in cash at pickup.
                </p>
              </Card>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
