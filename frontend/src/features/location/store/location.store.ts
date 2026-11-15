import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DeliveryAddress } from '../types/location.types';

type DeliveryAddressStore = {
  address: DeliveryAddress | null;
  setAddress: (address: DeliveryAddress) => void;
  clearAddress: () => void;
};

export const useDeliveryAddressStore = create<DeliveryAddressStore>()(
  persist(
    (set) => ({
      address: null,
      setAddress: (address) => set({ address }),
      clearAddress: () => set({ address: null }),
    }),
    {
      name: 'food-delivery-address',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ address: state.address }),
    },
  ),
);
