// ============================================================
// Location Store — GPS, addresses, delivery location
// ============================================================
import { create } from 'zustand';
import { Storage, StorageKeys } from '../services/storage';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Address {
  id: string;
  label: 'home' | 'work' | 'other';
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  lat: number;
  lng: number;
}

interface LocationState {
  currentLocation: LatLng | null;
  selectedAddress: Address | null;
  savedAddresses: Address[];
  locationPermission: 'granted' | 'denied' | 'unknown';
  isLocating: boolean;

  // Actions
  setCurrentLocation: (loc: LatLng) => void;
  setSelectedAddress: (address: Address) => void;
  addSavedAddress: (address: Address) => void;
  removeSavedAddress: (id: string) => void;
  setPermission: (status: 'granted' | 'denied' | 'unknown') => void;
  setLocating: (val: boolean) => void;
  hydrate: () => void;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  currentLocation: null,
  selectedAddress: null,
  savedAddresses: [],
  locationPermission: 'unknown',
  isLocating: false,

  hydrate: () => {
    const last = Storage.getObject<LatLng>(StorageKeys.LAST_LOCATION);
    const addresses = Storage.getObject<Address[]>(StorageKeys.SAVED_ADDRESSES) ?? [];
    if (last) set({ currentLocation: last });
    if (addresses.length) set({ savedAddresses: addresses, selectedAddress: addresses[0] });
  },

  setCurrentLocation: (loc) => {
    Storage.setObject(StorageKeys.LAST_LOCATION, loc);
    set({ currentLocation: loc });
  },

  setSelectedAddress: (address) => {
    set({ selectedAddress: address });
  },

  addSavedAddress: (address) => {
    const updated = [...get().savedAddresses, address];
    Storage.setObject(StorageKeys.SAVED_ADDRESSES, updated);
    set({ savedAddresses: updated });
  },

  removeSavedAddress: (id) => {
    const updated = get().savedAddresses.filter((a) => a.id !== id);
    Storage.setObject(StorageKeys.SAVED_ADDRESSES, updated);
    set({ savedAddresses: updated });
  },

  setPermission: (status) => set({ locationPermission: status }),
  setLocating: (val) => set({ isLocating: val }),
}));
