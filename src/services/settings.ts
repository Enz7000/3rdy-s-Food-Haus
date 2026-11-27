'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Settings, SettingsState } from '@/types';
import { seedSettings } from '@/lib/seed';

const migrate = (persistedState: any) => {
  if (!persistedState?.state?.settings) return persistedState;
  const s = persistedState.state.settings;
  if (s.gcashQrImage && !s.gcashQrImage.includes('?v=')) {
    s.gcashQrImage = `${s.gcashQrImage}?v=2`;
  }
  if (s.mayaQrImage && !s.mayaQrImage.includes('?v=')) {
    s.mayaQrImage = `${s.mayaQrImage}?v=2`;
  }
  return persistedState;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: seedSettings,
      isHydrated: false,

      setHydrated: (value: boolean) => set({ isHydrated: value }),

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),
    }),
    {
      name: '3rdys-settings',
      storage: createJSONStorage(() => localStorage),
      migrate,
      version: 1,
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);