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
        logger.warn('AsyncStorage unavailable while reading cart store', { name });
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
        logger.warn('AsyncStorage unavailable while writing cart store', { name });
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
        logger.warn('AsyncStorage unavailable while removing cart store', { name });
        return;
      }

      throw error;
    }
  },
};

type CartItems = Record<string, number>;

type CartState = {
  items: CartItems;
  addOne: (productId: string) => void;
  removeOne: (productId: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      addOne: (productId: string) => {
        const current = get().items[productId] ?? 0;
        const nextQuantity = current + 1;

        set((state) => ({
          items: {
            ...state.items,
            [productId]: nextQuantity,
          },
        }));

        void enqueue({
          id: `cart-add-${productId}-${Date.now()}`,
          module: 'shop',
          operation: 'shop:cart:add',
          payload: { productId, quantity: nextQuantity },
          createdAt: Date.now(),
        });
      },
      removeOne: (productId: string) => {
        const current = get().items[productId] ?? 0;

        if (current <= 1) {
          set((state) => {
            const next = { ...state.items };
            delete next[productId];
            return { items: next };
          });

          void enqueue({
            id: `cart-remove-${productId}-${Date.now()}`,
            module: 'shop',
            operation: 'shop:cart:remove',
            payload: { productId, quantity: 0 },
            createdAt: Date.now(),
          });
          return;
        }

        const nextQuantity = current - 1;

        set((state) => ({
          items: {
            ...state.items,
            [productId]: nextQuantity,
          },
        }));

        void enqueue({
          id: `cart-remove-${productId}-${Date.now()}`,
          module: 'shop',
          operation: 'shop:cart:remove',
          payload: { productId, quantity: nextQuantity },
          createdAt: Date.now(),
        });
      },
      clear: () => {
        set({ items: {} });

        void enqueue({
          id: `cart-clear-${Date.now()}`,
          module: 'shop',
          operation: 'shop:cart:clear',
          payload: { reason: 'user_clear' },
          createdAt: Date.now(),
        });
      },
    }),
    {
      name: 'amrutam-cart',
      storage: createJSONStorage(() => safePersistStorage),
      version: 1,
    }
  )
);
