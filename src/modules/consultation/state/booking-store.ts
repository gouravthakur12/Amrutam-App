import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
    Booking,
    BookingResult,
    hasSlotConflict,
    isDoubleBooking,
    isSlotExpired,
} from '@/src/modules/consultation/domain/booking';
import { Doctor } from '@/src/modules/consultation/domain/doctor';
import { useFeatureFlags } from '@/src/shared/config/feature-flags';
import { logger } from '@/src/shared/monitoring/logger';
import { enqueue } from '@/src/shared/sync/offline-queue';

type BookingStore = {
  bookings: Booking[];
  addBooking: (params: { doctor: Doctor; slot: string }) => BookingResult;
  cancelBooking: (id: string) => void;
};

export const useBookingStore = create<BookingStore>()(
  persist(
    (set, get) => ({
      bookings: [],
      addBooking: ({ doctor, slot }) => {
        const { bookings } = get();

        if (isSlotExpired(slot)) {
          return { success: false, reason: 'expired' };
        }

        if (isDoubleBooking(bookings, doctor.id, slot)) {
          return { success: false, reason: 'duplicate' };
        }

        if (hasSlotConflict(bookings, slot, doctor.id)) {
          return { success: false, reason: 'conflict' };
        }

        const booking: Booking = {
          id: `bk-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          doctorId: doctor.id,
          doctorName: doctor.name,
          doctorSpeciality: doctor.speciality,
          slot,
          fee: doctor.fee,
          bookedAt: Date.now(),
          status: 'confirmed',
        };

        set((state) => ({ bookings: [...state.bookings, booking] }));

        if (useFeatureFlags.getState().flags.enableBookingQueue) {
          void enqueue({
            id: booking.id,
            module: 'consultation',
            operation: 'consultation:book',
            payload: { doctorId: doctor.id, slot, fee: doctor.fee },
            createdAt: Date.now(),
          });
        } else {
          logger.info('Skipping enqueue because booking queue feature is disabled', {
            bookingId: booking.id,
          });
        }

        return { success: true };
      },
      cancelBooking: (id) => {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, status: 'cancelled' as const } : b
          ),
        }));

        if (useFeatureFlags.getState().flags.enableBookingQueue) {
          void enqueue({
            id: `cancel-${id}-${Date.now()}`,
            module: 'consultation',
            operation: 'consultation:cancel',
            payload: { bookingId: id },
            createdAt: Date.now(),
          });
        }
      },
    }),
    {
      name: 'amrutam-bookings',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    }
  )
);
