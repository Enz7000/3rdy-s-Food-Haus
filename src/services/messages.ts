'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Message, MessageState } from '@/types';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const useMessageStore = create<MessageState>()(
  persist(
    (set) => ({
      messages: [],
      isHydrated: false,

      setHydrated: (value: boolean) => set({ isHydrated: value }),

      addMessage: (message) =>
        set((state) => ({
          messages: [
            {
              ...message,
              id: generateId(),
              read: false,
              createdAt: Date.now(),
            },
            ...state.messages,
          ],
        })),

      markAsRead: (id) =>
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === id ? { ...m, read: true } : m
          ),
        })),

      deleteMessage: (id) =>
        set((state) => ({
          messages: state.messages.filter((m) => m.id !== id),
        })),
    }),
    {
      name: '3rdys-messages',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);