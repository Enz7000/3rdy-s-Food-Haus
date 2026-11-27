'use client';

import { useEffect, useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, Calendar, Clock, MapPin, ArrowRight, Info } from 'lucide-react';
import { useOrderStore } from '@/services/orders';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';
import Link from 'next/link';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { orders } = useOrderStore();
  const [order, setOrder] = useState<typeof orders[0] | null>(null);

  useEffect(() => {
    if (orderId) {
      const found = orders.find((o) => o.id === orderId);
      if (found) setOrder(found);
    }
  }, [orderId, orders]);

  if (!order) {
    return (
      <div className="container-custom py-12 flex items-center justify-center min-h-[60vh]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-text-muted">Loading order details...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="w-24 h-24 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-success/20"
          >
            <CheckCircle className="h-12 w-12 text-success" />
          </motion.div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mb-3">Order Placed!</h1>
          <p className="text-text-muted">Your pre-order has been confirmed. Here are your details:</p>
        </div>

        <Card padding="lg" className="glass-strong mb-6 border border-white/60 shadow-soft-lg rounded-2xl">
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 bg-white/40 rounded-2xl border border-white/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shadow-soft">
                  <CheckCircle className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-text-muted">Order ID</p>
                  <p className="font-mono font-medium text-text-secondary tracking-wider">{order.id}</p>
                </div>
              </div>
              <Badge variant="info" className="bg-primary/10 text-primary font-medium border border-primary/20">Awaiting Verification</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-white/60 bg-white/30">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Pickup Code</p>
                <p className="font-display font-bold text-2xl text-primary tracking-widest">{order.pickupCode}</p>
              </div>
              <div className="p-5 rounded-2xl border border-white/60 bg-white/30">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Payment Reference</p>
                <p className="font-mono text-sm text-text-secondary truncate">{order.paymentReference}</p>
              </div>
            </div>

            <div className="border-t border-white/40 pt-6 space-y-3">
              <div className="flex items-center gap-4 text-sm">
                <Calendar className="h-5 w-5 text-primary-600" />
                <span className="text-text-muted">Pickup Date:</span>
                <span className="font-medium text-text-secondary">{formatDate(order.pickupDate)}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <Clock className="h-5 w-5 text-primary-600" />
                <span className="text-text-muted">Pickup Time:</span>
                <span className="font-medium text-text-secondary">{formatTime(order.pickupTime)}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <MapPin className="h-5 w-5 text-primary-600" />
                <span className="text-text-muted">Location:</span>
                <span className="font-medium text-text-secondary">Pre-Order Pickup Counter</span>
              </div>
            </div>

            <div className="border-t border-white/40 pt-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Order Subtotal</span>
                <span className="font-medium text-text-secondary">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Downpayment Paid</span>
                <span className="font-medium text-plum">{formatCurrency(order.downpayment)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Balance Due (Cash)</span>
                <span className="font-medium text-text-secondary">{formatCurrency(order.balance)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-ink pt-3 border-t border-white/40">
                <span>Total</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
            </div>

            {order.specialInstructions && (
              <div className="p-5 rounded-2xl border border-primary/50 bg-primary/5">
                <p className="font-medium text-primary-600 mb-1">Special Instructions:</p>
                <p className="text-text-secondary">{order.specialInstructions}</p>
              </div>
            )}
          </div>
        </Card>

        <Card padding="lg" className="glass-strong mb-6 border border-white/60 shadow-soft-lg rounded-2xl">
          <div className="flex gap-4">
            <Info className="h-6 w-6 text-warning-dark flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-warning-dark mb-2">Important Reminders</p>
              <ul className="text-sm text-text-secondary space-y-1">
                <li>• Bring a valid ID and your Order ID / Pickup Code</li>
                <li>• Arrive within your scheduled pickup window</li>
                <li>• Orders are held for 30 minutes past the pickup time</li>
                <li>• Downpayment is non-refundable for no-shows</li>
                <li>• Pay the remaining balance in cash at pickup</li>
              </ul>
            </div>
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/orders">
            <Button className="w-full sm:w-auto flex-1">View My Orders</Button>
          </Link>
          <Link href="/menu">
            <Button variant="outline" className="w-full sm:w-auto flex-1">
              Continue Ordering
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="container-custom py-12 flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4" /><p className="text-text-muted">Loading order details...</p></div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
