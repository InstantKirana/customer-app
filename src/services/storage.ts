// ============================================================
// MMKV Storage Wrapper — 10x faster than AsyncStorage
// ============================================================
import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV({ id: 'instant-kirana' });

export const Storage = {
  // String
  getString: (key: string): string | undefined => storage.getString(key),
  setString: (key: string, value: string): void => storage.set(key, value),

  // Number
  getNumber: (key: string): number | undefined => storage.getNumber(key),
  setNumber: (key: string, value: number): void => storage.set(key, value),

  // Boolean
  getBool: (key: string): boolean | undefined => storage.getBoolean(key),
  setBool: (key: string, value: boolean): void => storage.set(key, value),

  // Object (JSON serialized)
  getObject: <T>(key: string): T | null => {
    const raw = storage.getString(key);
    if (!raw) return null;
    try { return JSON.parse(raw) as T; } catch { return null; }
  },
  setObject: <T>(key: string, value: T): void =>
    storage.set(key, JSON.stringify(value)),

  // Delete
  delete: (key: string): void => storage.delete(key),
  clearAll: (): void => storage.clearAll(),

  // Keys
  getAllKeys: (): string[] => storage.getAllKeys(),
};

// Named keys — avoid magic strings
export const StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  LANGUAGE: 'language',
  ONBOARDING_DONE: 'onboarding_done',
  SAVED_ADDRESSES: 'saved_addresses',
  CART: 'cart',
  LAST_LOCATION: 'last_location',
};
