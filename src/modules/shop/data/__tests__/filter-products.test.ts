import { filterProducts, generateProducts } from '../mock-products';

const testProducts = generateProducts(100);

describe('filterProducts', () => {
  it('returns all products when no filters are applied', () => {
    const result = filterProducts(testProducts, {
      query: '',
      category: 'All',
      sortBy: 'relevance',
    });
    expect(result).toHaveLength(testProducts.length);
  });

  it('filters by query string matching name', () => {
    const result = filterProducts(testProducts, {
      query: 'Herbs',
      category: 'All',
      sortBy: 'relevance',
    });
    result.forEach((p) =>
      expect(
        p.name.toLowerCase().includes('herbs') || p.category.toLowerCase().includes('herbs')
      ).toBe(true)
    );
  });

  it('filters by category', () => {
    const result = filterProducts(testProducts, {
      query: '',
      category: 'Supplements',
      sortBy: 'relevance',
    });
    result.forEach((p) => expect(p.category).toBe('Supplements'));
  });

  it('returns empty array when query matches nothing', () => {
    const result = filterProducts(testProducts, {
      query: 'zzznomatch',
      category: 'All',
      sortBy: 'relevance',
    });
    expect(result).toHaveLength(0);
  });

  it('sorts by price ascending', () => {
    const result = filterProducts(testProducts, {
      query: '',
      category: 'All',
      sortBy: 'priceLowToHigh',
    });
    for (let i = 1; i < result.length; i += 1) {
      expect(result[i].price).toBeGreaterThanOrEqual(result[i - 1].price);
    }
  });

  it('sorts by price descending', () => {
    const result = filterProducts(testProducts, {
      query: '',
      category: 'All',
      sortBy: 'priceHighToLow',
    });
    for (let i = 1; i < result.length; i += 1) {
      expect(result[i].price).toBeLessThanOrEqual(result[i - 1].price);
    }
  });

  it('sorts by rating descending', () => {
    const result = filterProducts(testProducts, {
      query: '',
      category: 'All',
      sortBy: 'ratingHighToLow',
    });
    for (let i = 1; i < result.length; i += 1) {
      expect(result[i].rating).toBeLessThanOrEqual(result[i - 1].rating);
    }
  });
});
