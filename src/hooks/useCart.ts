'use client';

import { useMemo } from 'react';
import { useCartStore } from '@/services/cart';
import { useMenuStore } from '@/services/menu';
import { formatCurrency } from '@/lib/utils';
import type { CartItemWithDish } from '@/types';

export function useCart() {
  const { items, isOpen, isHydrated, addItem, removeItem, updateQuantity, clearCart, toggleCart, openCart, closeCart } = useCartStore();
  const { dishes } = useMenuStore();

  const itemsWithDish: CartItemWithDish[] = useMemo(() => {
    return items.map((item) => {
      const dish = dishes.find((d) => d.id === item.dishId);
      return {
        ...item,
        dish: dish!,
      };
    }).filter((item) => item.dish);
  }, [items, dishes]);

  const subtotal = useMemo(() => {
    return itemsWithDish.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  }, [itemsWithDish]);

  const itemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  return {
    items: itemsWithDish,
    rawItems: items,
    isOpen,
    isHydrated,
    subtotal,
    itemCount,
    formattedSubtotal: formatCurrency(subtotal),
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    toggleCart,
    openCart,
    closeCart,
  };
}

export function useCartCount() {
  const { items, isHydrated } = useCartStore();
  if (!isHydrated) return { count: 0, isHydrated: false };
  return { count: items.reduce((sum, item) => sum + item.quantity, 0), isHydrated: true };
}