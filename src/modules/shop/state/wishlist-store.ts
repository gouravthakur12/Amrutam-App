import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { logger } from '@/src/shared/monitoring/logger';
import { enqueue } from '@/src/shared/sync/offline-queue';

function isNativeModuleUnavailableError(error: unknown): boolean {
  return error instanceof Error && error.message.includes('Native module is null');
}

const safePersistStorage = {
  async getItem(name: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(name);
    } catch (error) {
      if (isNativeModuleUnavailableError(error)) {
        logger.warn('AsyncStorage unavailable while reading wishlist store', { name });
        return null;
      }

      throw error;
    }
  },
  async setItem(name: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(name, value);
    } catch (error) {
      if (isNativeModuleUnavailableError(error)) {
        logger.warn('AsyncStorage unavailable while writing wishlist store', { name });
        return;
      }

      throw error;
    }
  },
  async removeItem(name: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(name);
    } catch (error) {
      if (isNativeModuleUnavailableError(error)) {
        logger.warn('AsyncStorage unavailable while removing wishlist store', { name });
        return;
      }

      throw error;
    }
  },
};

type WishlistStore = {
  ids: string[];
  toggle: (productId: string) => void;
};

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) => {
        const { ids } = get();
        const enabled = !ids.includes(productId);

        if (ids.includes(productId)) {
          set({ ids: ids.filter((id) => id !== productId) });
        } else {
          set({ ids: [...ids, productId] });
        }

        void enqueue({
          id: `wishlist-toggle-${productId}-${Date.now()}`,
          module: 'shop',
          operation: 'shop:wishlist:toggle',
          payload: { productId, enabled },
          createdAt: Date.now(),
        });
      },
    }),
    {
      name: 'amrutam-wishlist',
      storage: createJSONStorage(() => safePersistStorage),
      version: 1,
    }
  )
);
