import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Dropdown } from '@/components/ui/dropdown';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useDoctorsQuery } from '@/src/modules/consultation/data/use-doctors-query';
import { DoctorSpeciality } from '@/src/modules/consultation/domain/doctor';

const specialityOptions = [
  { label: 'All Specialities', value: 'All' },
  { label: 'Ayurveda', value: 'Ayurveda' },
  { label: 'Dermatology', value: 'Dermatology' },
  { label: 'Pediatrics', value: 'Pediatrics' },
  { label: 'Nutrition', value: 'Nutrition' },
  { label: 'Women Health', value: 'WomenHealth' },
  { label: 'Orthopedics', value: 'Orthopedics' },
];

const ratingOptions = [
  { label: 'Any Rating', value: '3' },
  { label: '3.5 and above', value: '3.5' },
  { label: '4.0 and above', value: '4' },
  { label: '4.5 and above', value: '4.5' },
];

export default function ConsultationScreen() {
  const [query, setQuery] = useState('');
  const [speciality, setSpeciality] = useState<DoctorSpeciality | 'All'>('All');
  const [minRatingStr, setMinRatingStr] = useState('3');
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const minRating = parseFloat(minRatingStr);
  const doctorsQuery = useDoctorsQuery({ query, speciality, minRating });

  const visibleDoctors = useMemo(
    () => doctorsQuery.filteredDoctors.slice(0, 200),
    [doctorsQuery.filteredDoctors]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Consultations</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View upcoming consultations"
          style={[styles.upcomingBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/consultation/upcoming')}>
          <Text style={styles.upcomingBtnText}>Upcoming</Text>
        </Pressable>
      </View>

      <TextInput
        placeholder="Search doctor or speciality..."
        placeholderTextColor={colors.textMuted}
        style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.inputBorder, color: colors.text }]}
        value={query}
        onChangeText={setQuery}
        accessibilityLabel="Search doctors"
      />

      <View style={styles.filterRow}>
        <View style={styles.filterCol}>
          <Dropdown
            label="Speciality"
            value={speciality}
            options={specialityOptions}
            onChange={(v) => setSpeciality(v as DoctorSpeciality | 'All')}
          />
        </View>
        <View style={styles.filterCol}>
          <Dropdown
            label="Min Rating"
            value={minRatingStr}
            options={ratingOptions}
            onChange={setMinRatingStr}
          />
        </View>
      </View>


      <Text style={[styles.meta, { color: colors.textMuted }]}>
        {`${doctorsQuery.filteredDoctors.length} doctors found`}
      </Text>

      <FlatList
        data={visibleDoctors}
        keyExtractor={(item) => item.id}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={8}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View details for ${item.name}`}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push(`/consultation/${item.id}`)}>
            <View style={[styles.avatar, { backgroundColor: colors.primary + '1F' }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {item.name.charAt(0)}
              </Text>
            </View>
            <View style={styles.cardTextWrap}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.cardBody, { color: colors.textMuted }]}>
                {`${item.speciality}  ·  ${item.yearsOfExperience} yrs exp`}
              </Text>
              <View style={styles.cardMeta}>
                <Text style={[styles.rating, { color: colors.text }]}>{`★ ${item.rating}`}</Text>
                <Text style={[styles.fee, { color: colors.primary }]}>{`Rs ${item.fee}`}</Text>
              </View>
            </View>
            <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 58, paddingHorizontal: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 26, fontWeight: '700' },
  upcomingBtn: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  upcomingBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  search: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  filterRow: { flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 4 },
  filterCol: { flex: 1 },
  meta: { marginTop: 12, marginBottom: 8, fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: 24, gap: 10 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '700' },
  cardTextWrap: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardBody: { fontSize: 12, marginBottom: 6 },
  cardMeta: { flexDirection: 'row', gap: 14 },
  rating: { fontSize: 13, fontWeight: '600' },
  fee: { fontSize: 13, fontWeight: '700' },
  chevron: { fontSize: 22, fontWeight: '300' },
});
