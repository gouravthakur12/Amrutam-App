export type ProductCategory =
  | 'Supplements'
  | 'Herbs'
  | 'Skincare'
  | 'Immunity'
  | 'Digestive'
  | 'HairCare';

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  rating: number;
  inStock: boolean;
};

export type ProductFilter = {
  query: string;
  category: ProductCategory | 'All';
  sortBy: 'relevance' | 'priceLowToHigh' | 'priceHighToLow' | 'ratingHighToLow';
};
