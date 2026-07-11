import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getProductById } from '@/src/modules/shop/data/mock-products';
import { useCartStore } from '@/src/modules/shop/state/cart-store';
import { useWishlistStore } from '@/src/modules/shop/state/wishlist-store';
import { useToast } from '@/src/shared/ui/toast/toast-provider';

export default function WishlistScreen() {
  const ids = useWishlistStore((s) => s.ids);
  const toggle = useWishlistStore((s) => s.toggle);
  const addOne = useCartStore((s) => s.addOne);
  const { showToast } = useToast();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const wishlistedProducts = useMemo(
    () => ids.map(getProductById).filter(Boolean),
    [ids]
  );

  if (wishlistedProducts.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>Your wishlist is empty.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      data={wishlistedProducts}
      keyExtractor={(item) => item!.id}
      renderItem={({ item }) => {
        if (!item) return null;
        return (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View ${item.name}`}
              style={styles.cardInfo}
              onPress={() => router.push(`/shop/${item.id}`)}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{item.name}</Text>
              <Text
                style={[styles.cardMeta, { color: colors.textMuted }]}>{`${item.category}  ·  Rs ${item.price}`}</Text>
            </Pressable>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add to cart"
                style={[styles.cartBtn, { backgroundColor: colors.primary }]}
                onPress={() => {
                  addOne(item.id);
                  showToast({ title: 'Added to cart', message: item.name, kind: 'success' });
                }}>
                <Text style={styles.cartBtnText}>Add</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Remove from wishlist"
                style={[styles.removeBtn, { borderColor: colors.error }]}
                onPress={() => toggle(item.id)}>
                <Text style={[styles.removeBtnText, { color: colors.error }]}>✕</Text>
              </Pressable>
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, textAlign: 'center' },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardMeta: { fontSize: 13 },
  actions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  cartBtn: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  cartBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  removeBtn: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  removeBtnText: { fontSize: 14, fontWeight: '700' },
});
