'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, AuthState, RegisterData } from '@/types';

const DEMO_ADMIN: User = {
  id: 'admin-demo',
  name: 'Admin User',
  mobile: '09651948056',
  email: 'admin@demo.com',
  password: 'admin123',
  role: 'admin',
  createdAt: Date.now(),
};

// TODO: This is a localStorage demo backend. Passwords are stored in plain text
// (see src/services/auth.ts and src/services/users). Before any production use,
// replace this with proper authentication: hashed passwords (bcrypt/scrypt),
// server-side session verification, and HTTPS. Do not remove the demo admin
// without product sign-off; it is the seeded admin for local development.

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isHydrated: false,

      setHydrated: (value: boolean) => set({ isHydrated: value }),

      login: async (email: string, password: string) => {
        const { users } = useUserStore.getState();
        const user = users.find((u) => u.email === email && u.password === password);
        if (user) {
          set({ user, isAuthenticated: true });
          return true;
        }
        return false;
      },

      register: async (data: RegisterData) => {
        const { users, addUser } = useUserStore.getState();
        if (users.some((u) => u.email === data.email)) {
          return false;
        }
        const newUser: User = {
          id: generateId(),
          name: data.name,
          mobile: data.mobile,
          email: data.email,
          password: data.password,
          role: 'customer',
          createdAt: Date.now(),
        };
        addUser(newUser);
        set({ user: newUser, isAuthenticated: true });
        return true;
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      updateProfile: async (data: Partial<User>) => {
        const { user } = get();
        if (!user) return;
        const { updateUser } = useUserStore.getState();
        const updated = { ...user, ...data };
        updateUser(user.id, updated);
        set({ user: updated });
      },
    }),
    {
      name: '3rdys-auth',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);

interface UserStoreState {
  users: User[];
  addUser: (user: User) => void;
  updateUser: (id: string, user: Partial<User>) => void;
}

export const useUserStore = create<UserStoreState>()(
  persist(
    (set) => ({
      users: [DEMO_ADMIN],
      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      updateUser: (id, updates) =>
        set((state) => ({
          users: state.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
        })),
    }),
    {
      name: '3rdys-users',
      storage: createJSONStorage(() => localStorage),
    }
  )
);