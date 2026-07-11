import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getRecordById } from '@/src/modules/records/data/mock-records';
import { HealthRecordAttachment } from '@/src/modules/records/domain/health-record';
import { useRecordsStore } from '@/src/modules/records/state/records-store';
import { useFeatureFlags } from '@/src/shared/config/feature-flags';
import { useLocalization } from '@/src/shared/config/localization';

function AttachmentPreview({ attachment }: { attachment: HealthRecordAttachment }) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const isPdf = attachment.kind === 'pdf';

  return (
    <View style={[styles.attachmentBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Image source={{ uri: attachment.thumbnailUrl }} style={styles.attachmentThumbnail} contentFit="cover" />
      <View style={styles.attachmentMeta}>
        <Text style={[styles.attachmentTitle, { color: colors.text }]}>
          {attachment.fileName}
        </Text>
        <Text style={[styles.attachmentSub, { color: colors.textMuted }]}>
          {isPdf ? 'PDF Document' : 'Image File'}
        </Text>
      </View>
      <View style={[styles.previewBadge, { backgroundColor: colors.primary }]}>
        <Text style={styles.previewBadgeText}>View</Text>
      </View>
    </View>
  );
}

export default function RecordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const enableAttachmentPreview = useFeatureFlags((s) => s.flags.enableAttachmentPreview);
  const t = useLocalization((s) => s.t);
  const reviewedById = useRecordsStore((s) => s.reviewedById);
  const toggleReviewed = useRecordsStore((s) => s.toggleReviewed);

  const record = typeof id === 'string' ? getRecordById(id) : undefined;

  if (!record) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textMuted }}>Record not found.</Text>
      </View>
    );
  }

  const isReviewed = reviewedById[record.id] ?? false;
  const mergedTags = isReviewed && !record.tags.includes('reviewed')
    ? [...record.tags, 'reviewed']
    : record.tags;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.typeBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.typeBadgeText}>{record.type}</Text>
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{record.title}</Text>
        <Text style={[styles.date, { color: colors.textMuted }]}>{record.createdAt}</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Tags</Text>
      <View style={styles.tagsRow}>
        {mergedTags.map((tag) => (
          <View
            key={tag}
            style={[styles.tag, { backgroundColor: colors.chipBg, borderColor: colors.border }]}>
            <Text style={[styles.tagText, { color: colors.chipText }]}>{tag}</Text>
          </View>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Toggle reviewed status"
        style={[styles.reviewBtn, { borderColor: isReviewed ? colors.primary : colors.border, backgroundColor: isReviewed ? colors.primary : colors.surface }]}
        onPress={() => toggleReviewed(record.id)}>
        <Text style={[styles.reviewBtnText, { color: isReviewed ? '#FFFFFF' : colors.text }]}>
          {isReviewed ? 'Marked as Reviewed' : 'Mark as Reviewed'}
        </Text>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Attachment</Text>
      {enableAttachmentPreview ? (
        record.attachment ? (
          <AttachmentPreview attachment={record.attachment} />
        ) : (
          <View style={[styles.disabledAttachment, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ color: colors.textMuted }}>No attachment available</Text>
          </View>
        )
      ) : (
        <View style={[styles.disabledAttachment, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={{ color: colors.textMuted }}>{t('attachmentPreviewDisabled')}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16 },
  typeBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 10,
  },
  typeBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 6 },
  date: { fontSize: 13 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 8 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  tagText: { fontSize: 12, fontWeight: '600' },
  reviewBtn: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  reviewBtnText: { fontSize: 13, fontWeight: '700' },
  attachmentBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  attachmentThumbnail: {
    width: 72,
    height: 72,
    borderRadius: 10,
  },
  attachmentMeta: { flex: 1 },
  attachmentTitle: { fontSize: 14, fontWeight: '700' },
  attachmentSub: { fontSize: 12, marginTop: 2 },
  previewBadge: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  previewBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  disabledAttachment: { borderRadius: 14, borderWidth: 1, padding: 14 },
});
