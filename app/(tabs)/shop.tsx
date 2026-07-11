import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Dropdown } from '@/components/ui/dropdown';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useProductsQuery } from '@/src/modules/shop/data/use-products-query';
import { ProductCategory } from '@/src/modules/shop/domain/product';
import { useCartStore } from '@/src/modules/shop/state/cart-store';
import { useWishlistStore } from '@/src/modules/shop/state/wishlist-store';
import { useFeatureFlags } from '@/src/shared/config/feature-flags';
import { useLocalization } from '@/src/shared/config/localization';
import { useToast } from '@/src/shared/ui/toast/toast-provider';

const categoryOptions = [
  { label: 'All Categories', value: 'All' },
  { label: 'Supplements', value: 'Supplements' },
  { label: 'Herbs', value: 'Herbs' },
  { label: 'Skincare', value: 'Skincare' },
  { label: 'Immunity', value: 'Immunity' },
  { label: 'Digestive', value: 'Digestive' },
  { label: 'Hair Care', value: 'HairCare' },
];

const sortOptions = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Price: Low to High', value: 'priceLowToHigh' },
  { label: 'Price: High to Low', value: 'priceHighToLow' },
  { label: 'Top Rated', value: 'ratingHighToLow' },
];

export default function ShopScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'All'>('All');
  const [sortBy, setSortBy] =
    useState<'relevance' | 'priceLowToHigh' | 'priceHighToLow' | 'ratingHighToLow'>('relevance');
  const [page, setPage] = useState(1);

  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const cartItems = useCartStore((s) => s.items);
  const addOne = useCartStore((s) => s.addOne);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const enableWishlist = useFeatureFlags((s) => s.flags.enableWishlist);
  const t = useLocalization((s) => s.t);
  const { showToast } = useToast();

  const productsQuery = useProductsQuery({ query, category, sortBy }, page, 40);

  const cartCount = useMemo(
    () => Object.values(cartItems).reduce((sum, v) => sum + v, 0),
    [cartItems]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('shop')}</Text>
        <View style={styles.headerActions}>
          {enableWishlist ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Wishlist, ${wishlistIds.length} items`}
              style={[styles.headerBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
              onPress={() => router.push('/shop/wishlist')}>
              <Text style={[styles.headerBtnText, { color: colors.text }]}>{`♥ ${wishlistIds.length}`}</Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Cart, ${cartCount} items`}
            style={[styles.headerBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/shop/cart')}>
            <Text style={[styles.headerBtnText, { color: '#FFFFFF' }]}>{`${t('cart')} (${cartCount})`}</Text>
          </Pressable>
        </View>
      </View>

      <TextInput
        placeholder="Search products..."
        placeholderTextColor={colors.textMuted}
        style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.inputBorder, color: colors.text }]}
        value={query}
        onChangeText={(text) => { setQuery(text); setPage(1); }}
        accessibilityLabel="Search products"
      />

      <View style={styles.filterRow}>
        <View style={styles.filterCol}>
          <Dropdown
            label="Category"
            value={category}
            options={categoryOptions}
            onChange={(v) => { setCategory(v as ProductCategory | 'All'); setPage(1); }}
          />
        </View>
        <View style={styles.filterCol}>
          <Dropdown
            label="Sort By"
            value={sortBy}
            options={sortOptions}
            onChange={(v) => { setSortBy(v as typeof sortBy); setPage(1); }}
          />
        </View>
      </View>

      <Text style={[styles.meta, { color: colors.textMuted }]}>{`${productsQuery.filteredProducts.length} ${t('products')}`}</Text>

      <FlatList
        data={productsQuery.pagedProducts}
        keyExtractor={(item) => item.id}
        initialNumToRender={14}
        maxToRenderPerBatch={14}
        windowSize={10}
        contentContainerStyle={styles.list}
        onEndReachedThreshold={0.7}
        onEndReached={() => { if (productsQuery.hasMore) setPage((v) => v + 1); }}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View ${item.name}`}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push(`/shop/${item.id}`)}>
            <View style={styles.cardTextWrap}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.cardBody, { color: colors.textMuted }]}>{`${item.category}  ·  ★ ${item.rating}`}</Text>
              <Text style={[styles.cardPrice, { color: colors.text }]}>{`Rs ${item.price}`}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${item.name} to cart`}
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                addOne(item.id);
                if (!enableWishlist) {
                  showToast({ title: t('wishlistDisabled'), kind: 'info' });
                }
              }}>
              <Text style={styles.addButtonLabel}>{t('addToCart')}</Text>
            </Pressable>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 58, paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '700' },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerBtn: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 },
  headerBtnText: { fontSize: 13, fontWeight: '700' },
  search: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  filterRow: { flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 4 },
  filterCol: { flex: 1 },
  meta: { marginTop: 12, marginBottom: 8, fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: 24, gap: 10 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTextWrap: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardBody: { fontSize: 12, marginBottom: 6 },
  cardPrice: { fontSize: 15, fontWeight: '800' },
  addButton: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  addButtonLabel: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
