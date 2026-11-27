'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { useOrderStore, STATUS_ORDER } from '@/services/orders';
import { useMenuStore } from '@/services/menu';
import { useMessageStore } from '@/services/messages';
import { formatCurrency } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

const STATUS_COLORS = {
  'Awaiting Downpayment Verification': '#F59E0B',
  Confirmed: '#7C3AED',
  Preparing: '#3B82F6',
  'Ready for Pickup': '#10B981',
  Completed: '#10B981',
  Cancelled: '#EF4444',
  'No-Show': '#EF4444',
};

export default function AdminDashboard() {
  const { orders } = useOrderStore();
  const { dishes } = useMenuStore();
  const { messages } = useMessageStore();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStart = today.getTime();

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const awaitingVerification = orders.filter((o) => o.status === 'Awaiting Downpayment Verification').length;
    const activeOrders = orders.filter((o) => ['Confirmed', 'Preparing', 'Ready for Pickup'].includes(o.status)).length;
    const readyForPickup = orders.filter((o) => o.status === 'Ready for Pickup').length;
    const completedOrders = orders.filter((o) => o.status === 'Completed');
    const totalSales = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);
    const collectedDownpayments = completedOrders.reduce((sum, o) => sum + o.downpayment, 0);
    const collectedBalances = completedOrders.reduce((sum, o) => sum + o.balance, 0);
    const unreadMessages = messages.filter((m) => !m.read).length;

    return {
      totalOrders,
      awaitingVerification,
      activeOrders,
      readyForPickup,
      totalSales,
      collectedDownpayments,
      collectedBalances,
      unreadMessages,
    };
  }, [orders, messages]);

  const salesByDay = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      return date.getTime();
    });

    return last7Days.map((dayStart) => {
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      const dayOrders = orders.filter(
        (o) => o.status === 'Completed' && o.createdAt >= dayStart && o.createdAt < dayEnd
      );
      const sales = dayOrders.reduce((sum, o) => sum + o.subtotal, 0);
      const date = new Date(dayStart);
      return {
        date: date.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' }),
        sales,
      };
    });
  }, [orders]);

  const statusDistribution = useMemo(() => {
    return STATUS_ORDER.map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
      color: STATUS_COLORS[status as keyof typeof STATUS_COLORS] || '#6B6485',
    })).filter((d) => d.count > 0);
  }, [orders]);

  const topDishes = useMemo(() => {
    const dishSales: Record<string, { name: string; quantity: number; revenue: number }> = {};

    orders
      .filter((o) => o.status === 'Completed')
      .forEach((order) => {
        order.items.forEach((item) => {
          if (!dishSales[item.dishId]) {
            dishSales[item.dishId] = { name: item.name, quantity: 0, revenue: 0 };
          }
          dishSales[item.dishId].quantity += item.quantity;
          dishSales[item.dishId].revenue += item.price * item.quantity;
        });
      });

    return Object.values(dishSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [orders]);

  const paymentCollection = useMemo(() => {
    const completed = orders.filter((o) => o.status === 'Completed');
    const downpayments = completed.reduce((sum, o) => sum + o.downpayment, 0);
    const balances = completed.reduce((sum, o) => sum + o.balance, 0);
    return [
      { name: 'Downpayments Collected', value: downpayments },
      { name: 'Balances Collected', value: balances },
    ];
  }, [orders]);

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Dashboard</h1>
          <p className="text-text-muted">Overview of your restaurant's performance</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-muted">
          <span className="w-2 h-2 rounded-full bg-success" />
          Live Data
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon="📦"
          color="primary"
        />
        <StatCard
          title="Awaiting Verification"
          value={stats.awaitingVerification}
          icon="⏳"
          color="warning"
          badge={stats.awaitingVerification > 0 && 'Action needed'}
        />
        <StatCard
          title="Active Orders"
          value={stats.activeOrders}
          icon="🔥"
          color="info"
        />
        <StatCard
          title="Ready for Pickup"
          value={stats.readyForPickup}
          icon="✅"
          color="success"
          badge={stats.readyForPickup > 0 && 'Notify customers'}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <h2 className="font-display text-xl font-semibold text-ink mb-6">Completed Sales (Last 7 Days)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="white/30" />
                <XAxis dataKey="date" stroke="white/60" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="white/60" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₱${v >= 1000 ? (v/1000).toFixed(1) + 'k' : v}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #E9E3F7', borderRadius: '12px', boxShadow: '0 10px 40px -10px rgba(124, 58, 237, 0.15)' }}
                  formatter={(value: number) => [formatCurrency(value), 'Sales']}
                />
                <Bar dataKey="sales" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <h2 className="font-display text-xl font-semibold text-ink mb-6">Order Status Distribution</h2>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="count"
                  nameKey="status"
                  label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #E9E3F7', borderRadius: '12px' }}
                  formatter={(value: number) => [value, 'Orders']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <h2 className="font-display text-xl font-semibold text-ink mb-6">Top Dishes</h2>
          <div className="space-y-4">
            {topDishes.length > 0 ? (
              topDishes.map((dish, index) => (
                <div key={dish.name} className="flex items-center gap-4">
                  <div className={cn('w-8 h-8 rounded-full flex items-center justify-center font-medium text-sm', index === 0 ? 'bg-champagne text-ink-900' : index === 1 ? 'bg-white/50 text-text-secondary' : index === 2 ? 'bg-white/40 text-text-secondary' : 'bg-white/30 text-text-muted')}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text-secondary truncate">{dish.name}</p>
                    <p className="text-sm text-text-muted">{dish.quantity} sold • {formatCurrency(dish.revenue)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-text-muted text-center py-8">No completed orders yet</p>
            )}
          </div>
        </Card>

        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <h2 className="font-display text-xl font-semibold text-ink mb-6">Payment Collection</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentCollection} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="white/30" />
                <XAxis type="number" stroke="white/60" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₱${v >= 1000 ? (v/1000).toFixed(1) + 'k' : v}`} />
                <YAxis dataKey="name" type="category" stroke="white/60" fontSize={12} tickLine={false} axisLine={false} width={140} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #E9E3F7', borderRadius: '12px' }}
                  formatter={(value: number) => [formatCurrency(value), 'Collected']}
                />
                <Bar dataKey="value" fill="#7C3AED" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-white/60 bg-white/30 text-center">
              <p className="text-2xl font-display font-bold text-plum">{formatCurrency(paymentCollection[0]?.value || 0)}</p>
              <p className="text-xs text-text-muted">Downpayments</p>
            </div>
            <div className="p-4 rounded-xl border border-white/60 bg-white/30 text-center">
              <p className="text-2xl font-display font-bold text-plum">{formatCurrency(paymentCollection[1]?.value || 0)}</p>
              <p className="text-xs text-text-muted">Balances</p>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <h2 className="font-display text-xl font-semibold text-ink mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/admin/orders?filter=awaiting" className="glass p-6 rounded-xl border border-white/60 shadow-soft hover:border-primary/50 transition-all group">
              <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <svg className="h-6 w-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="font-medium text-ink mb-1">Verify Downpayments</h3>
              <p className="text-sm text-text-muted">{stats.awaitingVerification} pending</p>
            </Link>
            <Link href="/admin/orders?filter=ready" className="glass p-6 rounded-xl border border-white/60 shadow-soft hover:border-primary/50 transition-all group">
              <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <svg className="h-6 w-6 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 className="font-medium text-ink mb-1">Ready for Pickup</h3>
              <p className="text-sm text-text-muted">{stats.readyForPickup} orders</p>
            </Link>
            <Link href="/admin/menu" className="glass p-6 rounded-xl border border-white/60 shadow-soft hover:border-primary/50 transition-all group">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <svg className="h-6 w-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              </div>
              <h3 className="font-medium text-ink mb-1">Manage Menu</h3>
              <p className="text-sm text-text-muted">{dishes.length} dishes</p>
            </Link>
            <Link href="/admin/messages" className="glass p-6 rounded-xl border border-white/60 shadow-soft hover:border-primary/50 transition-all group">
              <div className="w-12 h-12 bg-info/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <svg className="h-6 w-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              </div>
              <h3 className="font-medium text-ink mb-1">Messages</h3>
              <p className="text-sm text-text-muted">{stats.unreadMessages} unread</p>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

function StatCard({ title, value, icon, color, badge }: { title: string; value: number; icon: string; color: string; badge?: string | boolean }) {
  const colors = {
    primary: 'bg-primary/10 text-primary-600',
    warning: 'bg-warning/10 text-warning-dark',
    info: 'bg-info/10 text-info-dark',
    success: 'bg-success/10 text-success',
  };

  return (
    <Card padding="lg" className="glass rounded-2xl border border-white/60 shadow-soft relative">
      {badge && (
        <Badge variant={color === 'warning' ? 'warning' : color === 'success' ? 'success' : 'info'} className="absolute top-4 right-4 text-xs">
          {badge}
        </Badge>
      )}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-muted mb-1">{title}</p>
          <p className="font-display text-3xl font-bold text-ink">{value}</p>
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center text-2xl', colors[color as keyof typeof colors])}>
          {icon}
        </div>
      </div>
    </Card>
  );
}
