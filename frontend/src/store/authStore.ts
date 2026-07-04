import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/axios';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  token: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          set({ user: data, isLoading: false });
        } catch (err: unknown) {
          const message = (err as { response?: { data?: { message?: string } } })
            ?.response?.data?.message || 'Login failed';
          set({ error: message, isLoading: false });
          throw err;
        }
      },

      register: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/register', { name, email, password });
          set({ user: data, isLoading: false });
        } catch (err: unknown) {
          const message = (err as { response?: { data?: { message?: string } } })
            ?.response?.data?.message || 'Registration failed';
          set({ error: message, isLoading: false });
          throw err;
        }
      },

      logout: () => {
        set({ user: null, error: null });
        localStorage.removeItem('auth-storage');
      },

      clearError: () => set({ error: null }),
    }),
    { name: 'auth-storage' }
  )
);
