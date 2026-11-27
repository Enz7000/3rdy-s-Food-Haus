'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useOrderStore, STATUS_ORDER, canTransition, ALLOWED_TRANSITIONS } from '@/services/orders';
import { useMenuStore } from '@/services/menu';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Image } from '@/components/ui/Image';
import { cn } from '@/lib/utils';
import { Search, Filter, ChevronDown, Eye, AlertCircle, CheckCircle, Package, Truck } from 'lucide-react';

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'error' | 'info' | 'primary'> = {
  'Awaiting Downpayment Verification': 'warning',
  Confirmed: 'info',
  Preparing: 'info',
  'Ready for Pickup': 'success',
  Completed: 'success',
  Cancelled: 'error',
  'No-Show': 'error',
};

const STATUS_ICONS: Record<string, any> = {
  'Awaiting Downpayment Verification': AlertCircle,
  Confirmed: CheckCircle,
  Preparing: Package,
  'Ready for Pickup': Truck,
  Completed: CheckCircle,
  Cancelled: AlertCircle,
  'No-Show': AlertCircle,
};

const CANCEL_REASONS = [
  'Customer request',
  'Restaurant closed',
  'Item out of stock',
  'Other',
];

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, cancelOrder: cancelOrderStore } = useOrderStore();
  const { dishes } = useMenuStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => {
        const matchesSearch =
          order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.paymentReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.items.some((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [orders, searchQuery, statusFilter]);

  const handleVerifyDownpayment = (orderId: string) => {
    updateOrderStatus(orderId, 'Confirmed', 'admin');
  };

  const handleUpdateStatus = (orderId: string, newStatus: string) => {
    updateOrderStatus(orderId, newStatus as any, 'admin');
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus as any });
    }
  };

  const handleCancel = (orderId: string, reason: string) => {
    cancelOrderStore(orderId, reason, 'admin');
    setCancellingOrderId(null);
    setCancelReason('');
  };

  const handleComplete = (orderId: string) => {
    updateOrderStatus(orderId, 'Completed', 'admin');
  };

  const handleNoShow = (orderId: string) => {
    updateOrderStatus(orderId, 'No-Show', 'admin');
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Orders Management</h1>
          <p className="text-text-muted">View and manage all customer orders</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-text-muted hidden sm:block">
            {filteredOrders.length} of {orders.length} orders
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass p-4 rounded-xl border border-white/60 shadow-soft"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" />
            <input
              type="text"
              placeholder="Search orders, customers, items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/60 bg-white/50 text-text-secondary placeholder-text-muted focus:border-primary-600 focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
          <Dropdown
            options={[
              { value: 'all', label: 'All Statuses' },
              ...STATUS_ORDER.map((s) => ({ value: s, label: s })),
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="Filter by status"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {filteredOrders.length === 0 ? (
          <Card padding="lg" className="glass rounded-xl border border-white/60 shadow-soft text-center py-12">
            <Filter className="h-16 w-16 text-text-muted/50 mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold text-ink mb-2">No Orders Found</h2>
            <p className="text-text-muted">Try adjusting your search or filter</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order, index) => (
              <OrderRow
                key={order.id}
                order={order}
                index={index}
                onView={() => setSelectedOrder(order)}
                onVerify={handleVerifyDownpayment}
                onUpdateStatus={handleUpdateStatus}
                onCancel={() => setCancellingOrderId(order.id)}
                onComplete={handleComplete}
                onNoShow={handleNoShow}
                dishes={dishes}
              />
            ))}
          </div>
        )}
      </motion.div>

      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.id}` : 'Order Details'}
        size="xl"
      >
        {selectedOrder && <OrderDetailModal order={selectedOrder} dishes={dishes} />}
      </Modal>

      {cancellingOrderId && (
        <CancelModal
          orderId={cancellingOrderId}
          onClose={() => { setCancellingOrderId(null); setCancelReason(''); }}
          onConfirm={(reason) => handleCancel(cancellingOrderId!, reason)}
          reason={cancelReason}
          setReason={setCancelReason}
        />
      )}
    </div>
  );
}

function OrderRow({
  order,
  index,
  onView,
  onVerify,
  onUpdateStatus,
  onCancel,
  onComplete,
  onNoShow,
  dishes,
}: any) {
  const Icon = STATUS_ICONS[order.status] || AlertCircle;
  const statusColor = STATUS_COLORS[order.status];
  const canVerify = order.status === 'Awaiting Downpayment Verification';
  const canCancel = ['Awaiting Downpayment Verification', 'Confirmed', 'Preparing', 'Ready for Pickup'].includes(order.status);
  const allowedNextStatuses = ALLOWED_TRANSITIONS[order.status as keyof typeof ALLOWED_TRANSITIONS] || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="glass rounded-xl border border-white/60 p-4 shadow-soft"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onView}
            className="p-2 rounded-xl hover:bg-white/30 transition-colors"
            aria-label="View order details"
          >
            <Eye className="h-5 w-5 text-text-muted" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <span className="font-display font-semibold text-lg text-ink">{order.id}</span>
              <Badge variant={statusColor}>{order.status}</Badge>
            </div>
            <p className="text-sm text-text-secondary">{order.customerName} • {order.customerMobile}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm text-text-muted">
            <span>{order.items.length} items</span>
            <span>•</span>
            <span className="font-medium text-primary-600">{formatCurrency(order.subtotal)}</span>
          </div>

          {canVerify && (
            <Button size="sm" onClick={() => onVerify(order.id)} className="bg-warning-dark text-white hover:bg-warning">
              Verify Payment
            </Button>
          )}

          {allowedNextStatuses.length > 0 && (
            <Dropdown
              options={allowedNextStatuses.map((s) => ({ value: s, label: s }))}
              value={order.status}
              onChange={(newStatus) => onUpdateStatus(order.id, newStatus)}
              placeholder="Update status"
            />
          )}

          {canCancel && order.status !== 'Awaiting Downpayment Verification' && (
            <Button variant="outline" size="sm" onClick={onCancel} className="text-error border-error hover:bg-error/10">
              Cancel
            </Button>
          )}

          {order.status === 'Ready for Pickup' && (
            <>
              <Button size="sm" onClick={() => onComplete(order.id)} className="bg-success text-white hover:bg-success/90">
                Mark Complete
              </Button>
              <Button variant="outline" size="sm" onClick={() => onNoShow(order.id)} className="text-error border-error hover:bg-error/10">
                No-Show
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 text-sm text-text-secondary">
          <span>Pickup: {formatDate(order.pickupDate)} at {formatTime(order.pickupTime)}</span>
          <span>•</span>
          <span>Ref: {order.paymentReference}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-text-muted">Downpayment:</span>
          <span className="font-medium text-plum">{formatCurrency(order.downpayment)}</span>
          <span className="text-text-muted">• Balance:</span>
          <span className="font-medium">{formatCurrency(order.balance)}</span>
        </div>
      </div>
    </motion.div>
  );
}

function OrderDetailModal({ order, dishes }: { order: any; dishes: any[] }) {
  const getDishImage = (dishId: string) => {
    const dish = dishes.find((d) => d.id === dishId);
    return dish?.image || '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-display text-xl font-bold text-ink">{order.id}</p>
          <p className="text-sm text-text-muted">Pickup Code: <span className="font-mono font-medium text-primary-600">{order.pickupCode}</span></p>
        </div>
        <Badge variant={STATUS_COLORS[order.status]}>{order.status}</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h3 className="font-medium text-text-secondary">Customer Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">Name</span><span className="text-text-secondary">{order.customerName}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Mobile</span><span className="text-text-secondary">{order.customerMobile}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Payment Ref</span><span className="font-mono text-text-secondary">{order.paymentReference}</span></div>
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="font-medium text-text-secondary">Pickup Schedule</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">Date</span><span className="text-text-secondary">{formatDate(order.pickupDate)}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Time</span><span className="text-text-secondary">{formatTime(order.pickupTime)}</span></div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-medium text-text-secondary mb-3">Order Items</h3>
        <div className="space-y-2">
          {order.items.map((item: any) => {
            const dish = dishes.find((d) => d.id === item.dishId);
            return (
              <div key={item.dishId} className="flex items-center gap-4 p-4 rounded-xl border border-white/40 bg-white/30">
                {dish && (
                  <Image src={dish.image} alt={dish.name} width={56} height={56} className="w-14 h-14 rounded-lg object-cover plate-ring" />
                )}
                <div className="flex-1">
                  <p className="font-medium text-text-secondary">{item.name}</p>
                  <p className="text-sm text-text-muted">{formatCurrency(item.price)} × {item.quantity}</p>
                </div>
                <p className="font-semibold text-plum">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/40 pt-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div className="sm:col-span-2"></div>
          <div className="flex justify-between"><span className="text-text-muted">Subtotal</span><span className="text-text-secondary">{formatCurrency(order.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-text-muted">Downpayment</span><span className="text-plum">{formatCurrency(order.downpayment)}</span></div>
          <div className="flex justify-between"><span className="text-text-muted">Balance</span><span className="text-text-secondary">{formatCurrency(order.balance)}</span></div>
          <div className="flex justify-between font-semibold text-lg">
            <span>Total</span>
            <span className="text-ink">{formatCurrency(order.subtotal)}</span>
          </div>
        </div>
      </div>

      {order.specialInstructions && (
        <div className="p-4 rounded-xl border border-primary/50 bg-primary/5">
          <p className="font-medium text-primary-600 mb-1">Special Instructions:</p>
          <p className="text-sm text-text-secondary">{order.specialInstructions}</p>
        </div>
      )}

      <div className="border-t border-white/40 pt-4">
        <h3 className="font-medium text-text-secondary mb-3">Status History</h3>
        <div className="space-y-2">
          {order.statusHistory.map((entry: any, i: number) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-white/40 bg-white/20">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="h-4 w-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{entry.status}</span>
                  {entry.reason && <Badge variant="default" className="text-xs">{entry.reason}</Badge>}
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
    </div>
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
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-strong rounded-2xl w-full max-w-md p-6 border border-white/60 shadow-soft-lg" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-xl font-bold text-ink mb-4">Cancel Order</h2>
        <p className="text-text-muted mb-6">Select a reason for cancelling this order:</p>
        <div className="space-y-2 mb-6">
          {CANCEL_REASONS.map((r) => (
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
          {reason === 'Other' && (
            <input
              type="text"
              placeholder="Please specify"
              className="w-full px-4 py-3 rounded-xl border border-white/60 bg-white/50 text-text-secondary placeholder-text-muted/50 focus:border-primary-600 focus:ring-2 focus:ring-primary/20 focus:outline-none ml-7"
              onChange={(e) => setReason(e.target.value)}
            />
          )}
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
