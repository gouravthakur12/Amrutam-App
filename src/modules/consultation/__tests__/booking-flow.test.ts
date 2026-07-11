import { getDoctorById } from '../data/mock-doctors';
import { Booking, hasSlotConflict, isDoubleBooking, isSlotExpired } from '../domain/booking';

describe('Full booking flow', () => {
  it('doctor seed contains expected data', () => {
    const doctor = getDoctorById('doc-1');
    expect(doctor).toBeDefined();
    expect(doctor?.id).toBe('doc-1');
    expect(doctor?.availableSlots.length).toBeGreaterThan(0);
  });

  it('all generated slots are in the future', () => {
    const doctor = getDoctorById('doc-1');
    doctor?.availableSlots.forEach((slot) => {
      expect(isSlotExpired(slot)).toBe(false);
    });
  });

  it('allows booking when no conflicts exist', () => {
    const doctor = getDoctorById('doc-1')!;
    const slot = doctor.availableSlots[0];
    const bookings: Booking[] = [];

    expect(isSlotExpired(slot)).toBe(false);
    expect(isDoubleBooking(bookings, doctor.id, slot)).toBe(false);
    expect(hasSlotConflict(bookings, slot, doctor.id)).toBe(false);
  });

  it('blocks a double booking attempt', () => {
    const doctor = getDoctorById('doc-1')!;
    const slot = '2028-05-01T10:00';
    const existing: Booking = {
      id: 'bk-e2e-1',
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorSpeciality: doctor.speciality,
      slot,
      fee: doctor.fee,
      bookedAt: Date.now(),
      status: 'confirmed',
    };

    expect(isDoubleBooking([existing], doctor.id, slot)).toBe(true);
  });

  it('blocks booking when another doctor occupies the same slot', () => {
    const doctor1 = getDoctorById('doc-1')!;
    const doctor2 = getDoctorById('doc-2')!;
    const sharedSlot = '2028-05-01T11:00';

    const existing: Booking = {
      id: 'bk-e2e-2',
      doctorId: doctor1.id,
      doctorName: doctor1.name,
      doctorSpeciality: doctor1.speciality,
      slot: sharedSlot,
      fee: doctor1.fee,
      bookedAt: Date.now(),
      status: 'confirmed',
    };

    expect(hasSlotConflict([existing], sharedSlot, doctor2.id)).toBe(true);
  });

  it('blocks booking for an expired slot', () => {
    expect(isSlotExpired('2020-01-01T09:00')).toBe(true);
  });
});
