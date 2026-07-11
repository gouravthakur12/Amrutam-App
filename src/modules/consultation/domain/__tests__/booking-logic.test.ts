import {
    Booking,
    hasSlotConflict,
    isDoubleBooking,
    isSlotExpired,
} from '../booking';

const futureSlot = '2028-01-15T10:00';
const pastSlot = '2020-01-01T09:00';

const confirmedBooking: Booking = {
  id: 'bk-1',
  doctorId: 'doc-1',
  doctorName: 'Dr. Test',
  doctorSpeciality: 'Ayurveda',
  slot: futureSlot,
  fee: 500,
  bookedAt: Date.now(),
  status: 'confirmed',
};

describe('isSlotExpired', () => {
  it('returns true for a past date', () => {
    expect(isSlotExpired(pastSlot)).toBe(true);
  });

  it('returns false for a future date', () => {
    expect(isSlotExpired(futureSlot)).toBe(false);
  });
});

describe('isDoubleBooking', () => {
  it('detects same doctor same slot', () => {
    expect(isDoubleBooking([confirmedBooking], 'doc-1', futureSlot)).toBe(true);
  });

  it('returns false for a different doctor', () => {
    expect(isDoubleBooking([confirmedBooking], 'doc-2', futureSlot)).toBe(false);
  });

  it('returns false for a different slot', () => {
    expect(isDoubleBooking([confirmedBooking], 'doc-1', '2028-02-01T10:00')).toBe(false);
  });

  it('returns false for a cancelled booking', () => {
    const cancelled: Booking = { ...confirmedBooking, status: 'cancelled' };
    expect(isDoubleBooking([cancelled], 'doc-1', futureSlot)).toBe(false);
  });
});

describe('hasSlotConflict', () => {
  it('detects conflict when different doctor has same slot', () => {
    expect(hasSlotConflict([confirmedBooking], futureSlot, 'doc-2')).toBe(true);
  });

  it('returns false for the same doctor (not a conflict)', () => {
    expect(hasSlotConflict([confirmedBooking], futureSlot, 'doc-1')).toBe(false);
  });

  it('returns false for a different slot', () => {
    expect(hasSlotConflict([confirmedBooking], '2028-02-01T10:00', 'doc-2')).toBe(false);
  });

  it('returns false when conflicting booking is cancelled', () => {
    const cancelled: Booking = { ...confirmedBooking, status: 'cancelled' };
    expect(hasSlotConflict([cancelled], futureSlot, 'doc-2')).toBe(false);
  });
});
