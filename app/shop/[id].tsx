import { useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getProductById } from '@/src/modules/shop/data/mock-products';
import { useCartStore } from '@/src/modules/shop/state/cart-store';
import { useWishlistStore } from '@/src/modules/shop/state/wishlist-store';
import { useFeatureFlags } from '@/src/shared/config/feature-flags';
import { useLocalization } from '@/src/shared/config/localization';
import { useToast } from '@/src/shared/ui/toast/toast-provider';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { showToast } = useToast();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const addOne = useCartStore((s) => s.addOne);
  const removeOne = useCartStore((s) => s.removeOne);
  const cartItems = useCartStore((s) => s.items);
  const toggle = useWishlistStore((s) => s.toggle);
  const wishlistedIds = useWishlistStore((s) => s.ids);
  const enableWishlist = useFeatureFlags((s) => s.flags.enableWishlist);
  const t = useLocalization((s) => s.t);

  const product = typeof id === 'string' ? getProductById(id) : undefined;

  if (!product) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textMuted }}>Product not found.</Text>
      </View>
    );
  }

  const qty = cartItems[product.id] ?? 0;
  const wishlisted = wishlistedIds.includes(product.id);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.categoryRow}>
          <Text style={[styles.categoryText, { color: colors.primary }]}>{product.category}</Text>
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{product.name}</Text>
        <Text style={[styles.rating, { color: colors.textMuted }]}>{`★ ${product.rating}`}</Text>
        <Text style={[styles.price, { color: colors.text }]}>{`Rs ${product.price}`}</Text>
        <Text
          style={[styles.stock, { color: product.inStock ? colors.primary : colors.error }]}>
          {product.inStock ? 'In Stock' : 'Out of Stock'}
        </Text>
      </View>

      <View style={[styles.actionsBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {enableWishlist ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            style={[
              styles.wishlistBtn,
              { borderColor: wishlisted ? colors.primary : colors.border },
            ]}
            onPress={() => {
              toggle(product.id);
              showToast({
                title: wishlisted ? 'Removed from wishlist' : 'Added to wishlist',
                kind: 'success',
              });
            }}>
            <Text style={[styles.wishlistBtnText, { color: wishlisted ? colors.primary : colors.textMuted }]}>
              {wishlisted ? '♥  Wishlisted' : '♡  Add to Wishlist'}
            </Text>
          </Pressable>
        ) : (
          <View style={[styles.wishlistBtn, { borderColor: colors.border }]}>
            <Text style={[styles.wishlistBtnText, { color: colors.textMuted }]}>{t('wishlistDisabled')}</Text>
          </View>
        )}

        {product.inStock ? (
          qty === 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add to cart"
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                addOne(product.id);
                showToast({ title: 'Added to cart', message: product.name, kind: 'success' });
              }}>
              <Text style={styles.addBtnText}>Add to Cart</Text>
            </Pressable>
          ) : (
            <View style={styles.qtyRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Decrease quantity"
                style={[styles.qtyBtn, { borderColor: colors.border }]}
                onPress={() => removeOne(product.id)}>
                <Text style={[styles.qtyBtnText, { color: colors.text }]}>−</Text>
              </Pressable>
              <Text style={[styles.qtyCount, { color: colors.text }]}>{qty}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Increase quantity"
                style={[styles.qtyBtn, { backgroundColor: colors.primary }]}
                onPress={() => addOne(product.id)}>
                <Text style={[styles.qtyBtnText, { color: '#FFFFFF' }]}>+</Text>
              </Pressable>
            </View>
          )
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16 },
  categoryRow: { marginBottom: 8 },
  categoryText: { fontSize: 12, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  rating: { fontSize: 14, marginBottom: 6 },
  price: { fontSize: 26, fontWeight: '800', marginBottom: 6 },
  stock: { fontSize: 13, fontWeight: '700' },
  actionsBox: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 12 },
  wishlistBtn: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
  wishlistBtnText: { fontSize: 14, fontWeight: '700' },
  addBtn: { borderRadius: 12, padding: 14, alignItems: 'center' },
  addBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  qtyBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  qtyBtnText: { fontSize: 20, fontWeight: '700' },
  qtyCount: { fontSize: 20, fontWeight: '800', minWidth: 32, textAlign: 'center' },
});
