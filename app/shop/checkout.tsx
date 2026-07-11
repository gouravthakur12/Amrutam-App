import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getProductById } from '@/src/modules/shop/data/mock-products';
import { Product } from '@/src/modules/shop/domain/product';
import { useCartStore } from '@/src/modules/shop/state/cart-store';
import { useToast } from '@/src/shared/ui/toast/toast-provider';

type CheckoutLine = { product: Product; qty: number };

export default function CheckoutScreen() {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const { showToast } = useToast();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const checkoutLines = useMemo((): CheckoutLine[] => {
    return Object.entries(items).flatMap(([productId, qty]) => {
      const product = getProductById(productId);
      if (!product) return [];
      return [{ product, qty }];
    });
  }, [items]);

  const total = useMemo(
    () => checkoutLines.reduce((sum, line) => sum + line.product.price * line.qty, 0),
    [checkoutLines]
  );

  function handlePlaceOrder() {
    clear();
    showToast({ title: 'Order placed', message: 'Your order has been confirmed.', kind: 'success' });
    router.back();
  }

  if (checkoutLines.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textMuted }}>Cart is empty.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={checkoutLines}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={[styles.heading, { color: colors.text }]}>Order Summary</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{item.product.name}</Text>
            <View style={styles.cardRow}>
              <Text style={[styles.cardMeta, { color: colors.textMuted }]}>{`Qty: ${item.qty}`}</Text>
              <Text
                style={[styles.cardPrice, { color: colors.text }]}>{`Rs ${item.product.price * item.qty}`}</Text>
            </View>
          </View>
        )}
      />
      <View style={[styles.footer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.total, { color: colors.text }]}>{`Total  Rs ${total}`}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Place order"
          style={[styles.orderBtn, { backgroundColor: colors.primary }]}
          onPress={handlePlaceOrder}>
          <Text style={styles.orderBtnText}>Place Order</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 16, gap: 10 },
  heading: { fontSize: 17, fontWeight: '700', marginBottom: 12, paddingHorizontal: 2 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardMeta: { fontSize: 13 },
  cardPrice: { fontSize: 15, fontWeight: '800' },
  footer: {
    borderTopWidth: 1,
    padding: 16,
    paddingBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  total: { flex: 1, fontSize: 18, fontWeight: '800' },
  orderBtn: { borderRadius: 16, paddingHorizontal: 22, paddingVertical: 14 },
  orderBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
