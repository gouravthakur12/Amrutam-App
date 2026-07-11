export type BookingStatus = 'confirmed' | 'cancelled';

export type Booking = {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpeciality: string;
  slot: string;
  fee: number;
  bookedAt: number;
  status: BookingStatus;
};

export type BookingResult =
  | { success: true }
  | { success: false; reason: 'expired' | 'conflict' | 'duplicate' };

export function isSlotExpired(slot: string): boolean {
  return new Date(slot) < new Date();
}

export function isDoubleBooking(bookings: Booking[], doctorId: string, slot: string): boolean {
  return bookings.some(
    (b) => b.doctorId === doctorId && b.slot === slot && b.status === 'confirmed'
  );
}

export function hasSlotConflict(bookings: Booking[], slot: string, doctorId: string): boolean {
  return bookings.some(
    (b) => b.slot === slot && b.doctorId !== doctorId && b.status === 'confirmed'
  );
}
