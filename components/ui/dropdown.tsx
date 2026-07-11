import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type DropdownOption = { label: string; value: string };

type Props = {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
};

export function Dropdown({ label, value, options, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const selected = options.find((o) => o.value === value);

  return (
    <>
      <View>
        <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Select ${label}: ${selected?.label ?? value}`}
          style={[styles.trigger, { backgroundColor: colors.surface, borderColor: colors.inputBorder }]}
          onPress={() => setOpen(true)}>
          <Text style={[styles.triggerText, { color: colors.text }]} numberOfLines={1}>
            {selected?.label ?? value}
          </Text>
          <Text style={[styles.chevron, { color: colors.textMuted }]}>▾</Text>
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View
            style={[styles.sheet, { backgroundColor: colors.surface }]}
            onStartShouldSetResponder={() => true}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.text }]}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => {
                const active = item.value === value;
                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    style={[styles.option, active && { backgroundColor: colors.primary + '18' }]}
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}>
                    <Text
                      style={[
                        styles.optionText,
                        { color: active ? colors.primary : colors.text },
                      ]}>
                      {item.label}
                    </Text>
                    {active ? (
                      <Text style={[styles.checkmark, { color: colors.primary }]}>✓</Text>
                    ) : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  triggerText: { flex: 1, fontSize: 14, fontWeight: '600' },
  chevron: { fontSize: 13, marginLeft: 6 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 10,
    paddingBottom: 34,
    maxHeight: 420,
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  sheetTitle: { fontSize: 16, fontWeight: '700', paddingHorizontal: 18, marginBottom: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  optionText: { fontSize: 15, fontWeight: '500' },
  checkmark: { fontSize: 16, fontWeight: '700' },
});
