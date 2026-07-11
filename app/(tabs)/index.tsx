import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFeatureFlags } from '@/src/shared/config/feature-flags';
import { useLocalization } from '@/src/shared/config/localization';

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const lang = useLocalization((s) => s.lang);
  const setLang = useLocalization((s) => s.setLang);
  const t = useLocalization((s) => s.t);
  const flags = useFeatureFlags((s) => s.flags);
  const setFlag = useFeatureFlags((s) => s.setFlag);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Amrutam Super App</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>Phase 2 wiring in progress</Text>

      <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}> 
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('language')}</Text>
        <View style={styles.row}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Switch language to English"
            style={[styles.toggleBtn, { borderColor: lang === 'en' ? colors.primary : colors.border, backgroundColor: lang === 'en' ? colors.primary : colors.surface }]}
            onPress={() => setLang('en')}>
            <Text style={[styles.toggleLabel, { color: lang === 'en' ? '#FFFFFF' : colors.text }]}>EN</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Switch language to Hindi"
            style={[styles.toggleBtn, { borderColor: lang === 'hi' ? colors.primary : colors.border, backgroundColor: lang === 'hi' ? colors.primary : colors.surface }]}
            onPress={() => setLang('hi')}>
            <Text style={[styles.toggleLabel, { color: lang === 'hi' ? '#FFFFFF' : colors.text }]}>HI</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}> 
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('featureFlags')}</Text>
        <View style={styles.flagsWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle booking queue feature"
            style={[styles.flagChip, { borderColor: flags.enableBookingQueue ? colors.primary : colors.border, backgroundColor: flags.enableBookingQueue ? colors.primary : colors.chipBg }]}
            onPress={() => setFlag('enableBookingQueue', !flags.enableBookingQueue)}>
            <Text style={[styles.flagText, { color: flags.enableBookingQueue ? '#FFFFFF' : colors.chipText }]}>Booking Queue</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle wishlist feature"
            style={[styles.flagChip, { borderColor: flags.enableWishlist ? colors.primary : colors.border, backgroundColor: flags.enableWishlist ? colors.primary : colors.chipBg }]}
            onPress={() => setFlag('enableWishlist', !flags.enableWishlist)}>
            <Text style={[styles.flagText, { color: flags.enableWishlist ? '#FFFFFF' : colors.chipText }]}>Wishlist</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle attachment preview feature"
            style={[styles.flagChip, { borderColor: flags.enableAttachmentPreview ? colors.primary : colors.border, backgroundColor: flags.enableAttachmentPreview ? colors.primary : colors.chipBg }]}
            onPress={() => setFlag('enableAttachmentPreview', !flags.enableAttachmentPreview)}>
            <Text style={[styles.flagText, { color: flags.enableAttachmentPreview ? '#FFFFFF' : colors.chipText }]}>Attachment Preview</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Architecture Layers</Text>
        <Text style={[styles.cardBody, { color: colors.textMuted }]}>Presentation + Domain + Data + Platform</Text>
      </View>

      <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Scale Targets</Text>
        <Text style={[styles.cardBody, { color: colors.textMuted }]}>5,000 doctors • 20,000 products • 10,000 records</Text>
      </View>

      <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Implemented Tabs</Text>
        <Text style={[styles.cardBody, { color: colors.textMuted }]}>Consultations, Shop, Health Records</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingTop: 72,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardBody: {
    fontSize: 13,
  },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  toggleBtn: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  toggleLabel: { fontSize: 12, fontWeight: '700' },
  flagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  flagChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7 },
  flagText: { fontSize: 12, fontWeight: '700' },
});
