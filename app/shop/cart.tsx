import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getProductById } from '@/src/modules/shop/data/mock-products';
import { Product } from '@/src/modules/shop/domain/product';
import { useCartStore } from '@/src/modules/shop/state/cart-store';

type CartLine = { product: Product; qty: number };

export default function CartScreen() {
  const items = useCartStore((s) => s.items);
  const addOne = useCartStore((s) => s.addOne);
  const removeOne = useCartStore((s) => s.removeOne);
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const cartLines = useMemo((): CartLine[] => {
    return Object.entries(items).flatMap(([productId, qty]) => {
      const product = getProductById(productId);
      if (!product) return [];
      return [{ product, qty }];
    });
  }, [items]);

  const total = useMemo(
    () => cartLines.reduce((sum, line) => sum + line.product.price * line.qty, 0),
    [cartLines]
  );

  if (cartLines.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>Your cart is empty.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={cartLines}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardInfo}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{item.product.name}</Text>
              <Text
                style={[styles.cardMeta, { color: colors.textMuted }]}>{`Rs ${item.product.price} × ${item.qty}`}</Text>
            </View>
            <View style={styles.qtyRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Decrease quantity"
                style={[styles.qtyBtn, { borderColor: colors.border }]}
                onPress={() => removeOne(item.product.id)}>
                <Text style={[styles.qtyBtnText, { color: colors.text }]}>−</Text>
              </Pressable>
              <Text style={[styles.qtyCount, { color: colors.text }]}>{item.qty}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Increase quantity"
                style={[styles.qtyBtn, { backgroundColor: colors.primary }]}
                onPress={() => addOne(item.product.id)}>
                <Text style={[styles.qtyBtnText, { color: '#FFFFFF' }]}>+</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
      <View style={[styles.footer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.total, { color: colors.text }]}>{`Total  Rs ${total}`}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Proceed to checkout"
          style={[styles.checkoutBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/shop/checkout')}>
          <Text style={styles.checkoutBtnText}>Checkout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyText: { fontSize: 16, textAlign: 'center' },
  container: { flex: 1 },
  list: { padding: 16, gap: 12, paddingBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardMeta: { fontSize: 13 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  qtyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  qtyBtnText: { fontSize: 18, fontWeight: '700' },
  qtyCount: { fontSize: 17, fontWeight: '800', minWidth: 26, textAlign: 'center' },
  footer: {
    borderTopWidth: 1,
    padding: 16,
    paddingBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  total: { flex: 1, fontSize: 18, fontWeight: '800' },
  checkoutBtn: { borderRadius: 16, paddingHorizontal: 22, paddingVertical: 14 },
  checkoutBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
