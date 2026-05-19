// ============================================================
// Cart Store — items, quantities, totals, multi-store guard
// ============================================================
import { create } from 'zustand';
import { Storage, StorageKeys } from '../services/storage';
import { Config } from '../constants/config';

export interface CartItem {
  productId: string;
  name: string;
  nameHi: string;
  price: number;
  mrp: number;
  image: string;
  unit: string;   // e.g. "500g", "1L"
  quantity: number;
  storeId: string;
}

interface CartState {
  items: CartItem[];
  storeId: string | null;
  storeName: string | null;

  // Computed
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode: string | null;

  // Actions
  addItem: (item: Omit<CartItem, 'quantity'>) => 'added' | 'store_conflict';
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  clearCart: () => void;
  hydrateCart: () => void;
}

const calcTotals = (items: CartItem[], couponCode: string | null) => {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = couponCode ? Math.min(subtotal * 0.1, 50) : 0; // 10% off, max ₹50
  const deliveryFee = subtotal >= Config.FREE_DELIVERY_ABOVE ? 0 : Config.DELIVERY_FEE;
  const total = subtotal - discount + deliveryFee;
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  return { subtotal, discount, deliveryFee, total, totalItems };
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  storeId: null,
  storeName: null,
  totalItems: 0,
  subtotal: 0,
  deliveryFee: Config.DELIVERY_FEE,
  discount: 0,
  total: 0,
  couponCode: null,

  hydrateCart: () => {
    const saved = Storage.getObject<{
      items: CartItem[];
      storeId: string | null;
      storeName: string | null;
      couponCode: string | null;
    }>(StorageKeys.CART);
    if (saved) {
      const totals = calcTotals(saved.items, saved.couponCode);
      set({ ...saved, ...totals });
    }
  },

  addItem: (item) => {
    const { items, storeId, couponCode } = get();

    // Guard: only one store per cart
    if (storeId && storeId !== item.storeId) {
      return 'store_conflict';
    }

    const existing = items.find((i) => i.productId === item.productId);
    let updated: CartItem[];

    if (existing) {
      updated = items.map((i) =>
        i.productId === item.productId
          ? { ...i, quantity: Math.min(i.quantity + 1, Config.MAX_CART_QUANTITY) }
          : i,
      );
    } else {
      updated = [...items, { ...item, quantity: 1 }];
    }

    const totals = calcTotals(updated, couponCode);
    set({
      items: updated,
      storeId: item.storeId,
      ...totals,
    });
    Storage.setObject(StorageKeys.CART, { items: updated, storeId: item.storeId, couponCode });
    return 'added';
  },

  removeItem: (productId) => {
    const { items, couponCode } = get();
    const updated = items.filter((i) => i.productId !== productId);
    const totals = calcTotals(updated, couponCode);
    const storeId = updated.length > 0 ? get().storeId : null;
    set({ items: updated, storeId, ...totals });
    Storage.setObject(StorageKeys.CART, { items: updated, storeId, couponCode });
  },

  updateQuantity: (productId, quantity) => {
    const { items, couponCode } = get();
    const updated =
      quantity <= 0
        ? items.filter((i) => i.productId !== productId)
        : items.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.min(quantity, Config.MAX_CART_QUANTITY) } : i,
          );
    const totals = calcTotals(updated, couponCode);
    const storeId = updated.length > 0 ? get().storeId : null;
    set({ items: updated, storeId, ...totals });
    Storage.setObject(StorageKeys.CART, { items: updated, storeId, couponCode });
  },

  applyCoupon: (code) => {
    const { items } = get();
    const totals = calcTotals(items, code);
    set({ couponCode: code, ...totals });
  },

  removeCoupon: () => {
    const { items } = get();
    const totals = calcTotals(items, null);
    set({ couponCode: null, ...totals });
  },

  clearCart: () => {
    Storage.delete(StorageKeys.CART);
    set({
      items: [],
      storeId: null,
      storeName: null,
      couponCode: null,
      totalItems: 0,
      subtotal: 0,
      deliveryFee: Config.DELIVERY_FEE,
      discount: 0,
      total: 0,
    });
  },
}));
