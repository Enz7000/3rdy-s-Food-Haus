'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, CartState } from '@/types';

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isHydrated: false,

      setHydrated: (value: boolean) => set({ isHydrated: value }),

      addItem: (dishId: string) =>
        set((state) => {
          const existing = state.items.find((item) => item.dishId === dishId);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.dishId === dishId ? { ...item, quantity: item.quantity + 1 } : item
              ),
            };
          }
          return { items: [...state.items, { dishId, quantity: 1 }] };
        }),

      removeItem: (dishId: string) =>
        set((state) => ({
          items: state.items.filter((item) => item.dishId !== dishId),
        })),

      updateQuantity: (dishId: string, quantity: number) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((item) => item.dishId !== dishId) };
          }
          return {
            items: state.items.map((item) =>
              item.dishId === dishId ? { ...item, quantity } : item
            ),
          };
        }),

      clearCart: () => set({ items: [] }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      openCart: () => set({ isOpen: true }),

      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: '3rdys-cart',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);

export function useCartCount() {
  const { items, isHydrated } = useCartStore();
  if (!isHydrated) return { count: 0, isHydrated: false };
  return { count: items.reduce((sum, item) => sum + item.quantity, 0), isHydrated: true };
}