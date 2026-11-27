'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { useMemo } from 'react';
import type { Dish, MenuState } from '@/types';
import { seedDishes } from '@/lib/seed';

const CATEGORIES = ['Sizzling', 'Noodles', 'Appetizers', 'Desserts', 'Mains', 'Drinks'];

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function buildSeedDishes(): Dish[] {
  return seedDishes.map((dish, index) => ({
    ...dish,
    id: `seed-${index}`,
    available: dish.available ?? true,
    createdAt: Date.now() - index,
    updatedAt: Date.now() - index,
  }));
}

const SEED = buildSeedDishes();

function normalizeDish(raw: any): Dish | null {
  if (!raw || typeof raw !== 'object') return null;
  const name = typeof raw.name === 'string' ? raw.name : '';
  if (!name) return null;
  const category = CATEGORIES.includes(raw.category) ? raw.category : 'Mains';
  return {
    id: raw.id || generateId(),
    name,
    description: typeof raw.description === 'string' ? raw.description : '',
    price: typeof raw.price === 'number' ? raw.price : 0,
    category,
    image: typeof raw.image === 'string' && raw.image ? raw.image : '',
    available: raw.available === undefined ? true : !!raw.available,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}

function mergeDishes(saved: any, deletedDishIds: string[] = []): Dish[] {
  if (!Array.isArray(saved)) return SEED.filter((d) => !deletedDishIds.includes(d.id));
  const normalized = saved.map(normalizeDish).filter(Boolean) as Dish[];
  const result = [...normalized];
  for (const seed of SEED) {
    if (deletedDishIds.includes(seed.id)) continue;
    const exists = result.some(
      (d) => d.id === seed.id || d.name.toLowerCase() === seed.name.toLowerCase()
    );
    if (!exists) result.push({ ...seed });
  }
  if (result.length === 0) return SEED.filter((d) => !deletedDishIds.includes(d.id));
  for (const d of result) {
    if (!d.image) {
      const seed = SEED.find((s) => s.name.toLowerCase() === d.name.toLowerCase());
      if (seed) d.image = seed.image;
    }
  }
  return result;
}

export const useMenuStore = create<MenuState>()(
  persist(
    (set, get) => ({
      dishes: SEED,
      deletedDishIds: [],
      categories: CATEGORIES,
      isHydrated: false,

      setHydrated: (value: boolean) => set({ isHydrated: value }),

      addDish: (dish: any) =>
        set((state: any) => ({
          dishes: [
            ...state.dishes,
            {
              ...dish,
              id: generateId(),
              available: dish.available ?? true,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          ],
          deletedDishIds: state.deletedDishIds.filter((id: string) => id !== dish.id),
        })),

      updateDish: (id: any, updates: any) =>
        set((state: any) => ({
          dishes: state.dishes.map((dish: any) =>
            dish.id === id ? { ...dish, ...updates, updatedAt: Date.now() } : dish
          ),
        })),

      deleteDish: (id: any) =>
        set((state: any) => {
          const alreadyDeleted = state.deletedDishIds.includes(id);
          return {
            dishes: state.dishes.filter((dish: any) => dish.id !== id),
            deletedDishIds: alreadyDeleted ? state.deletedDishIds : [...state.deletedDishIds, id],
          };
        }),

      toggleAvailability: (id: any) =>
        set((state: any) => ({
          dishes: state.dishes.map((dish: any) =>
            dish.id === id ? { ...dish, available: !dish.available, updatedAt: Date.now() } : dish
          ),
        })),
    }),
    {
      name: '3rdys-menu',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ dishes: state.dishes, deletedDishIds: state.deletedDishIds }),
      migrate: (persisted: any, version: number) => {
        return { dishes: mergeDishes(persisted?.dishes ?? persisted), deletedDishIds: persisted?.deletedDishIds ?? [] };
      },
      merge: (persistedState: any, currentState: any) => {
        const saved = persistedState && typeof persistedState === 'object' ? persistedState.dishes : persistedState;
        const deletedIds = persistedState && typeof persistedState === 'object' ? persistedState.deletedDishIds : [];
        const mergedDishes = mergeDishes(saved, deletedIds);
        return {
          ...currentState,
          dishes: mergedDishes,
          deletedDishIds: deletedIds,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);

export function useAvailableDishes() {
  const { dishes, isHydrated } = useMenuStore();
  return useMemo(() => ({
    dishes: dishes.filter((d) => d.available).sort((a, b) => (b.sortOrder ?? 0) - (a.sortOrder ?? 0) || a.name.localeCompare(b.name)),
    isHydrated,
  }), [dishes, isHydrated]);
}

export function useAllDishes() {
  const { dishes, isHydrated } = useMenuStore();
  return { dishes, isHydrated };
}



