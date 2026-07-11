import { Product, ProductCategory, ProductFilter } from '@/src/modules/shop/domain/product';

const categories: ProductCategory[] = [
  'Supplements',
  'Herbs',
  'Skincare',
  'Immunity',
  'Digestive',
  'HairCare',
];

export function generateProducts(total: number): Product[] {
  const products: Product[] = [];

  for (let index = 1; index <= total; index += 1) {
    const category = categories[index % categories.length];
    products.push({
      id: `prd-${index}`,
      name: `${category} Formula ${index}`,
      category,
      price: 149 + (index % 40) * 20,
      rating: Math.round((3.2 + (index % 18) * 0.1) * 10) / 10,
      inStock: index % 9 !== 0,
    });
  }

  return products;
}

export const productsSeed = generateProducts(20000);

export function getProductById(id: string): Product | undefined {
  return productsSeed.find((p) => p.id === id);
}

function sortProducts(products: Product[], sortBy: ProductFilter['sortBy']) {
  if (sortBy === 'relevance') {
    return products;
  }

  const next = [...products];

  if (sortBy === 'priceLowToHigh') {
    next.sort((a, b) => a.price - b.price);
    return next;
  }

  if (sortBy === 'priceHighToLow') {
    next.sort((a, b) => b.price - a.price);
    return next;
  }

  next.sort((a, b) => b.rating - a.rating);
  return next;
}

export function filterProducts(products: Product[], filter: ProductFilter): Product[] {
  const query = filter.query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const searchMatch =
      query.length === 0 ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);

    const categoryMatch = filter.category === 'All' || product.category === filter.category;

    return searchMatch && categoryMatch;
  });

  return sortProducts(filtered, filter.sortBy);
}
