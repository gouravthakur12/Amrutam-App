import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';

import { Dropdown } from '@/components/ui/dropdown';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRecordsQuery } from '@/src/modules/records/data/use-records-query';
import { HealthRecordType } from '@/src/modules/records/domain/health-record';

const typeOptions = [
  { label: 'All Types', value: 'All' },
  { label: 'Lab Report', value: 'LabReport' },
  { label: 'Prescription', value: 'Prescription' },
  { label: 'Consultation', value: 'Consultation' },
  { label: 'Vaccination', value: 'Vaccination' },
  { label: 'Allergy', value: 'Allergy' },
];

export default function RecordsScreen() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<HealthRecordType | 'All'>('All');
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const recordsQuery = useRecordsQuery({ query, type });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Health Records</Text>
      <TextInput
        placeholder="Search by title or tag..."
        placeholderTextColor={colors.textMuted}
        style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.inputBorder, color: colors.text }]}
        value={query}
        onChangeText={setQuery}
        accessibilityLabel="Search health records"
      />

      <Dropdown
        label="Record Type"
        value={type}
        options={typeOptions}
        onChange={(v) => setType(v as HealthRecordType | 'All')}
      />

      <Text style={[styles.meta, { color: colors.textMuted }]}>{`${recordsQuery.filteredRecords.length} records`}</Text>

      <SectionList
        sections={recordsQuery.groupedRecords.map((group) => ({
          title: group.label,
          data: group.records,
        }))}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.section, { color: colors.textMuted, backgroundColor: colors.background }]}>
            {section.title.toUpperCase()}
          </Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View record ${item.title}`}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push(`/records/${item.id}`)}>
            <View style={styles.cardHeader}>
              <View style={[styles.typeBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.typeBadgeText}>{item.type}</Text>
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
            </View>
            <Text style={[styles.cardDate, { color: colors.textMuted }]}>{item.createdAt}</Text>
            {item.tags.length > 0 && (
              <Text style={[styles.cardTags, { color: colors.primary }]} numberOfLines={1}>
                {item.tags.map((t) => `#${t}`).join('  ')}
              </Text>
            )}
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 58, paddingHorizontal: 16 },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 12 },
  search: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  meta: { marginTop: 12, marginBottom: 8, fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: 24, gap: 8 },
  section: { fontSize: 13, fontWeight: '700', paddingVertical: 8, paddingHorizontal: 2, letterSpacing: 0.5 },
  card: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 8 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  typeBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  typeBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700' },
  cardDate: { fontSize: 12 },
  cardTags: { fontSize: 12, marginTop: 2 },
});
