'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Order, OrderState, OrderStatus, StatusHistoryEntry } from '@/types';
import { generateOrderId, generatePickupCode } from '@/lib/utils';

const STATUS_ORDER: OrderStatus[] = [
  'Awaiting Downpayment Verification',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Completed',
  'Cancelled',
  'No-Show',
];

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  'Awaiting Downpayment Verification': ['Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Cancelled'],
  Preparing: ['Ready for Pickup', 'Cancelled'],
  'Ready for Pickup': ['Completed', 'No-Show', 'Cancelled'],
  Completed: [],
  Cancelled: [],
  'No-Show': [],
};

function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      isHydrated: false,

      setHydrated: (value: boolean) => set({ isHydrated: value }),

      addOrder: (orderData) => {
        const now = Date.now();
        const order: Order = {
          ...orderData,
          id: generateOrderId(),
          pickupCode: generatePickupCode(),
          statusHistory: [
            {
              status: 'Awaiting Downpayment Verification',
              timestamp: now,
              by: 'customer',
            },
          ],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ orders: [order, ...state.orders] }));
        return order;
      },

      updateOrder: (id, updates) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id ? { ...order, ...updates, updatedAt: Date.now() } : order
          ),
        })),

      updateOrderStatus: (id, newStatus: OrderStatus, by: 'customer' | 'admin', reason?: string) => {
        const { orders } = get();
        const order = orders.find((o) => o.id === id);
        if (!order) return false;
        if (!canTransition(order.status, newStatus)) return false;

        const historyEntry: StatusHistoryEntry = {
          status: newStatus,
          timestamp: Date.now(),
          by,
          reason,
        };

        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  status: newStatus,
                  statusHistory: [...o.statusHistory, historyEntry],
                  updatedAt: Date.now(),
                }
              : o
          ),
        }));
        return true;
      },

      cancelOrder: (id, reason: string, by: 'customer' | 'admin') => {
        return get().updateOrderStatus(id, 'Cancelled', by, reason);
      },

      verifyDownpayment: (id: string) => {
        return get().updateOrderStatus(id, 'Confirmed', 'admin');
      },

      getOrdersByUser: (userId: string) => {
        return get().orders.filter((order) => order.userId === userId);
      },

      getAllOrders: () => {
        return get().orders;
      },
    }),
    {
      name: '3rdys-orders',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);

export { canTransition, STATUS_ORDER, ALLOWED_TRANSITIONS };