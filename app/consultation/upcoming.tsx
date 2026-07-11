import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useBookingStore } from '@/src/modules/consultation/state/booking-store';
import { useToast } from '@/src/shared/ui/toast/toast-provider';

export default function UpcomingConsultationsScreen() {
  const bookings = useBookingStore((s) => s.bookings);
  const cancelBooking = useBookingStore((s) => s.cancelBooking);
  const { showToast } = useToast();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  function handleCancel(id: string, doctorName: string) {
    cancelBooking(id);
    showToast({
      title: 'Booking cancelled',
      message: `Appointment with ${doctorName} removed.`,
      kind: 'info',
    });
  }

  if (bookings.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>No bookings yet.</Text>
      </View>
    );
  }

  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const cancelled = bookings.filter((b) => b.status === 'cancelled');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      data={[...confirmed, ...cancelled]}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <Text style={[styles.heading, { color: colors.text }]}>
          {`${confirmed.length} Confirmed  ·  ${cancelled.length} Cancelled`}
        </Text>
      }
      renderItem={({ item }) => (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardLeft}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{item.doctorName}</Text>
            <Text style={[styles.cardMeta, { color: colors.textMuted }]}>{item.doctorSpeciality}</Text>
            <Text style={[styles.cardSlot, { color: colors.primary }]}>{item.slot}</Text>
            <Text style={[styles.cardFee, { color: colors.textMuted }]}>{`Rs ${item.fee}`}</Text>
          </View>
          <View style={styles.cardRight}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    item.status === 'confirmed' ? colors.primary : colors.error,
                },
              ]}>
              <Text style={styles.statusText}>
                {item.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
              </Text>
            </View>
            {item.status === 'confirmed' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Cancel appointment with ${item.doctorName}`}
                style={[styles.cancelBtn, { borderColor: colors.error }]}
                onPress={() => handleCancel(item.id, item.doctorName)}>
                <Text style={[styles.cancelBtnText, { color: colors.error }]}>Cancel</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16 },
  content: { padding: 16, paddingBottom: 32, gap: 10 },
  heading: { fontSize: 15, fontWeight: '600', marginBottom: 12, paddingHorizontal: 2 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    gap: 8,
  },
  cardLeft: { flex: 1 },
  cardRight: { alignItems: 'flex-end', justifyContent: 'space-between' },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  cardMeta: { fontSize: 12, marginBottom: 2 },
  cardSlot: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  cardFee: { fontSize: 12 },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  cancelBtn: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 6,
  },
  cancelBtnText: { fontSize: 12, fontWeight: '700' },
});
