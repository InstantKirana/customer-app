// ============================================================
// Auth Store — user session, token, login/logout
// ============================================================
import { create } from 'zustand';
import { Storage, StorageKeys } from '../services/storage';
import { API } from '../services/api';
import { SocketService } from '../services/socket';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  language: 'en' | 'hi';
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  initAuth: () => void;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, otp: string) => Promise<void>;
  setName: (name: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoggedIn: false,
  isLoading: false,
  error: null,

  // Called on app boot — restore session from MMKV
  initAuth: () => {
    const token = Storage.getString(StorageKeys.AUTH_TOKEN);
    const user = Storage.getObject<User>(StorageKeys.USER);
    if (token && user) {
      set({ token, user, isLoggedIn: true });
      SocketService.connect();
    }
  },

  sendOtp: async (phone: string) => {
    set({ isLoading: true, error: null });
    try {
      await API.sendOtp(phone);
    } catch (err) {
      set({ error: (err as Error).message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  verifyOtp: async (phone: string, otp: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await API.verifyOtp(phone, otp);
      const { accessToken, refreshToken, user } = res.data;

      Storage.setString(StorageKeys.AUTH_TOKEN, accessToken);
      Storage.setString(StorageKeys.REFRESH_TOKEN, refreshToken);
      Storage.setObject(StorageKeys.USER, user);

      set({ token: accessToken, user, isLoggedIn: true });
      SocketService.connect();
    } catch (err) {
      set({ error: (err as Error).message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  setName: async (name: string) => {
    set({ isLoading: true });
    try {
      await API.updateProfile({ name });
      const updated = { ...get().user!, name };
      Storage.setObject(StorageKeys.USER, updated);
      set({ user: updated });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    SocketService.disconnect();
    Storage.clearAll();
    set({ user: null, token: null, isLoggedIn: false, error: null });
  },

  updateProfile: (data: Partial<User>) => {
    const updated = { ...get().user!, ...data };
    Storage.setObject(StorageKeys.USER, updated);
    set({ user: updated });
  },

  clearError: () => set({ error: null }),
}));
