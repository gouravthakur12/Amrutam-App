import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { filterProducts, productsSeed } from '@/src/modules/shop/data/mock-products';
import { Product, ProductFilter } from '@/src/modules/shop/domain/product';

export function useProductsQuery(filter: ProductFilter, page: number, pageSize: number) {
  const query = useQuery<Product[]>({
    queryKey: ['shop', 'products'],
    queryFn: async () => productsSeed,
  });

  const filteredProducts = useMemo(() => {
    if (!query.data) {
      return [];
    }
    return filterProducts(query.data, filter);
  }, [query.data, filter]);

  const pagedProducts = useMemo(() => {
    const end = page * pageSize;
    return filteredProducts.slice(0, end);
  }, [filteredProducts, page, pageSize]);

  return {
    ...query,
    filteredProducts,
    pagedProducts,
    hasMore: pagedProducts.length < filteredProducts.length,
  };
}
