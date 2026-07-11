import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { enqueue } from '@/src/shared/sync/offline-queue';

type RecordsState = {
  reviewedById: Record<string, boolean>;
  toggleReviewed: (recordId: string) => void;
};

export const useRecordsStore = create<RecordsState>()(
  persist(
    (set, get) => ({
      reviewedById: {},
      toggleReviewed: (recordId: string) => {
        const reviewed = !(get().reviewedById[recordId] ?? false);

        set((state) => ({
          reviewedById: {
            ...state.reviewedById,
            [recordId]: reviewed,
          },
        }));

        void enqueue({
          id: `record-reviewed-${recordId}-${Date.now()}`,
          module: 'records',
          operation: 'records:mark-reviewed',
          payload: { recordId, reviewed },
          createdAt: Date.now(),
        });
      },
    }),
    {
      name: 'amrutam-records-store',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    }
  )
);
