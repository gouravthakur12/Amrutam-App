import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getDoctorById } from '@/src/modules/consultation/data/mock-doctors';
import { hasSlotConflict, isDoubleBooking, isSlotExpired } from '@/src/modules/consultation/domain/booking';
import { useBookingStore } from '@/src/modules/consultation/state/booking-store';
import { useToast } from '@/src/shared/ui/toast/toast-provider';

export default function DoctorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { showToast } = useToast();
  const bookings = useBookingStore((s) => s.bookings);
  const addBooking = useBookingStore((s) => s.addBooking);
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const doctor = typeof id === 'string' ? getDoctorById(id) : undefined;

  if (!doctor) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textMuted }}>Doctor not found.</Text>
      </View>
    );
  }

  function handleBook(slot: string) {
    if (!doctor) return;
    const result = addBooking({ doctor, slot });

    if (!result.success) {
      const messages: Record<string, string> = {
        expired: 'This slot has already passed.',
        conflict: 'You already have a booking at this time.',
        duplicate: 'You have already booked this slot.',
      };
      showToast({ title: 'Cannot book', message: messages[result.reason], kind: 'error' });
      return;
    }

    showToast({
      title: 'Booking confirmed',
      message: `${doctor.name} · ${slot}`,
      kind: 'success',
    });
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.avatarRow}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primary + '1F' }]}>
            <Text style={[styles.avatarInitial, { color: colors.primary }]}>{doctor.name.charAt(0)}</Text>
          </View>
          <View style={styles.avatarInfo}>
            <Text style={[styles.name, { color: colors.text }]}>{doctor.name}</Text>
            <Text style={[styles.speciality, { color: colors.primary }]}>{doctor.speciality}</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>{doctor.yearsOfExperience}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Yrs Exp</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>{`★ ${doctor.rating}`}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Rating</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{`Rs ${doctor.fee}`}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Fee</Text>
          </View>
        </View>
        <Text style={[styles.about, { color: colors.textMuted }]}>{doctor.about}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View upcoming consultations"
        style={[styles.upcomingLink, { borderColor: colors.primary }]}
        onPress={() => router.push('/consultation/upcoming')}>
        <Text style={[styles.upcomingLinkText, { color: colors.primary }]}>
          View upcoming consultations
        </Text>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Available Slots</Text>

      {doctor.availableSlots.map((slot) => {
        const expired = isSlotExpired(slot);
        const conflict = hasSlotConflict(bookings, slot, doctor.id);
        const duplicate = isDoubleBooking(bookings, doctor.id, slot);
        const disabled = expired || conflict || duplicate;

        let badge = '';
        if (expired) badge = 'Expired';
        else if (duplicate) badge = 'Already booked';
        else if (conflict) badge = 'Slot conflict';

        return (
          <View
            key={slot}
            style={[styles.slotRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.slotInfo}>
              <Text style={[styles.slotTime, { color: disabled ? colors.textMuted : colors.text }]}>
                {slot}
              </Text>
              {badge ? (
                <Text style={[styles.slotBadge, { color: colors.error }]}>{badge}</Text>
              ) : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Book slot at ${slot}`}
              disabled={disabled}
              style={[
                styles.bookBtn,
                { backgroundColor: colors.primary },
                disabled ? styles.disabled : undefined,
              ]}
              onPress={() => handleBook(slot)}>
              <Text style={styles.bookBtnLabel}>Book</Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  infoCard: { borderRadius: 20, borderWidth: 1, padding: 20 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  avatarCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 26, fontWeight: '800' },
  avatarInfo: { flex: 1 },
  name: { fontSize: 20, fontWeight: '800', marginBottom: 2 },
  speciality: { fontSize: 13, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  statBox: { flex: 1, borderRadius: 12, borderWidth: 1, padding: 10, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '800', marginBottom: 2 },
  statLabel: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  about: { fontSize: 14, lineHeight: 22 },
  upcomingLink: { borderRadius: 14, borderWidth: 1, padding: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  upcomingLinkText: { fontSize: 14, fontWeight: '700' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: 4, marginBottom: 4 },
  slotRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  slotInfo: { flex: 1 },
  slotTime: { fontSize: 14, fontWeight: '700' },
  slotBadge: { fontSize: 11, fontWeight: '700', marginTop: 3 },
  bookBtn: { borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10 },
  bookBtnLabel: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  disabled: { opacity: 0.35 },
});
