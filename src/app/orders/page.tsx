'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useOrderStore, STATUS_ORDER, canTransition } from '@/services/orders';
import { useAuth } from '@/hooks/useAuth';
import { useToastStore } from '@/services/toast';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';
import { AlertCircle, Info, X, CheckCircle, Clock, Package, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

const STATUS_ICONS: Record<string, any> = {
  'Awaiting Downpayment Verification': Clock,
  Confirmed: CheckCircle,
  Preparing: Package,
  'Ready for Pickup': Truck,
  Completed: CheckCircle,
  Cancelled: X,
  'No-Show': AlertCircle,
};

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'error' | 'info' | 'primary'> = {
  'Awaiting Downpayment Verification': 'warning',
  Confirmed: 'info',
  Preparing: 'info',
  'Ready for Pickup': 'success',
  Completed: 'success',
  Cancelled: 'error',
  'No-Show': 'error',
};

export default function MyOrdersPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { orders, getOrdersByUser, updateOrderStatus } = useOrderStore();
  const { addToast } = useToastStore();
  const router = useRouter();
  const [userOrders, setUserOrders] = useState<typeof orders>([]);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    if (user) {
      setUserOrders(getOrdersByUser(user.id).sort((a, b) => b.createdAt - a.createdAt));
    }
  }, [user, getOrdersByUser]);

  if (authLoading) {
    return (
      <div className="container-custom py-12 flex items-center justify-center min-h-[60vh]">
        <div className="glass p-4 rounded-xl border border-white/60 shadow-soft">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container-custom py-12 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <AlertCircle className="h-16 w-16 text-text-muted/50 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Please Sign In</h1>
          <p className="text-text-muted mb-6">You need to be logged in to view your orders.</p>
          <Button className="btn-primary" onClick={() => router.push(`/login?callbackUrl=${encodeURIComponent('/orders')}`)}>
            Sign In
          </Button>
        </motion.div>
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
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">My Orders</h1>
        <p className="text-text-muted">Track your pre-orders and pickup status</p>
      </motion.div>

      {userOrders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <Package className="h-16 w-16 text-text-muted/50 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-ink mb-2">No Orders Yet</h2>
          <p className="text-text-muted mb-6">You haven't placed any pre-orders yet.</p>
          <Button className="btn-primary" onClick={() => router.push('/menu')}>Browse Menu</Button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {userOrders.map((order, index) => (
            <OrderCard
              key={order.id}
              order={order}
              index={index}
              onCancel={() => setCancellingOrderId(order.id)}
            />
          ))}
        </div>
      )}

      {cancellingOrderId && (
        <CancelModal
          orderId={cancellingOrderId}
          onClose={() => { setCancellingOrderId(null); setCancelReason(''); }}
          onConfirm={(reason) => {
            const success = updateOrderStatus(cancellingOrderId!, 'Cancelled', 'customer', reason);
            if (success) {
              addToast({ type: 'success', title: 'Order cancelled', message: 'Your order has been cancelled.' });
            } else {
              addToast({ type: 'error', title: 'Cannot cancel', message: 'This order cannot be cancelled at this stage.' });
            }
            setCancellingOrderId(null);
            setCancelReason('');
          }}
          reason={cancelReason}
          setReason={setCancelReason}
        />
      )}
    </div>
  );
}

function OrderCard({ order, index, onCancel }: { order: any; index: number; onCancel: () => void }) {
  const Icon = STATUS_ICONS[order.status] || Info;
  const statusColor = STATUS_COLORS[order.status] || 'info';
  const canCancel = order.status === 'Awaiting Downpayment Verification';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass rounded-2xl border border-white/60 overflow-hidden shadow-soft"
    >
      <div className={cn('p-5', order.status === 'Cancelled' && 'bg-error/5', order.status === 'No-Show' && 'bg-warning/5')}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${statusColor}/10 shadow-soft`)}>
              <Icon className={cn('h-6 w-6', `text-${statusColor}`)} />
            </div>
            <div>
              <p className="font-display font-semibold text-lg text-ink">{order.id}</p>
              <p className="text-sm text-text-muted">Pickup Code: <span className="font-mono font-medium text-primary-600">{order.pickupCode}</span></p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant={statusColor}>{order.status}</Badge>
            {canCancel && (
              <Button variant="ghost" size="sm" onClick={onCancel} className="text-error hover:bg-error/10">
                Cancel
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-text-muted">Pickup Date</p>
              <p className="font-medium text-text-secondary">{formatDate(order.pickupDate)}</p>
            </div>
            <div>
              <p className="text-text-muted">Pickup Time</p>
              <p className="font-medium text-text-secondary">{formatTime(order.pickupTime)}</p>
            </div>
            <div>
              <p className="text-text-muted">Payment Ref</p>
              <p className="font-mono text-xs text-text-secondary truncate max-w-xs">{order.paymentReference}</p>
            </div>
            <div className="text-right">
              <p className="text-text-muted">Total</p>
              <p className="font-display font-semibold text-primary-600">{formatCurrency(order.subtotal)}</p>
            </div>
          </div>

          <div className="border-t border-white/40 pt-3">
            <p className="font-medium text-text-secondary mb-2">Items:</p>
            <div className="space-y-1">
              {order.items.map((item: any) => (
                <div key={item.dishId} className="flex justify-between text-sm">
                  <span className="text-text-muted truncate pr-2">{item.name} × {item.quantity}</span>
                  <span className="font-medium text-text-secondary">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/40 pt-4">
          <p className="font-medium text-text-secondary mb-3">Status Timeline</p>
          <div className="space-y-3">
            {order.statusHistory.map((entry: any, i: number) => (
              <div key={i} className="flex items-start gap-4 relative">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    'w-3 h-3 rounded-full border-2 flex-shrink-0',
                    i === order.statusHistory.length - 1 ? `bg-${statusColor} border-${statusColor}` : 'bg-primary-600 border-primary-600'
                  )} />
                  {i < order.statusHistory.length - 1 && (
                    <div className="w-0.5 h-8 bg-white/40 mt-1" />
                  )}
                </div>
                <div className="flex-1 min-w-0 pt-1">
                  <div className="flex items-center gap-2">
                    <span className={cn('font-medium text-sm', i === order.statusHistory.length - 1 ? 'text-ink' : 'text-text-muted')}>
                      {entry.status}
                    </span>
                    {entry.reason && (
                      <Badge variant="default" className="text-xs">{entry.reason}</Badge>
                    )}
                  </div>
                  <p className="text-xs text-text-muted">
                    {new Date(entry.timestamp).toLocaleString('en-PH', {
                      timeZone: 'Asia/Manila',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                    {entry.by === 'admin' && ' • By restaurant'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {(order.status === 'Cancelled' || order.status === 'No-Show') && (
          <div
            className={`mt-4 p-4 rounded-xl text-sm ${order.status === 'Cancelled' ? 'border-error/40 bg-error/5 text-error' : 'border-warning/40 bg-warning/5 text-warning'}`}
          >
            {order.status === 'Cancelled' ? (
              <>
                <p className="font-medium">Your order was cancelled.</p>
                {order.statusHistory[order.statusHistory.length - 1]?.reason && (
                  <p className="mt-1">Reason: {order.statusHistory[order.statusHistory.length - 1].reason}</p>
                )}
              </>
            ) : (
              <>
                <p className="font-medium">You did not pick up this order.</p>
                <p className="mt-1">Downpayment is non-refundable per our policy.</p>
              </>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function CancelModal({
  orderId,
  onClose,
  onConfirm,
  reason,
  setReason,
}: {
  orderId: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  reason: string;
  setReason: (r: string) => void;
}) {
  const reasons = [
    'Changed mind',
    'Found better option',
    'Schedule conflict',
    'Price concerns',
    'Other',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-strong rounded-2xl w-full max-w-md p-6 border border-white/60 shadow-soft-lg" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-xl font-bold text-ink mb-4">Cancel Order</h2>
        <p className="text-text-muted mb-6">Please select a reason for cancelling your order:</p>
        <div className="space-y-2 mb-6">
          {reasons.map((r) => (
            <label
              key={r}
              className={cn(
                'flex items-center gap-3 p-3 rounded-xl border border-white/60 cursor-pointer transition-all',
                reason === r ? 'border-primary-600 bg-primary/5' : 'border-white/40 hover:border-primary/50'
              )}
            >
              <input
                type="radio"
                name="cancelReason"
                value={r}
                checked={reason === r}
                onChange={() => setReason(r)}
                className="w-4 h-4 text-primary-600 focus:ring-primary-600"
              />
              <span className="text-text-secondary">{r}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Keep Order</Button>
          <Button onClick={() => onConfirm(reason)} disabled={!reason} className="flex-1 bg-primary-600 hover:bg-primary-dark">
            Confirm Cancellation
          </Button>
        </div>
      </div>
    </div>
  );
}
