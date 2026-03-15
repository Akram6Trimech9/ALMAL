export type ProductBadge    = 'new' | 'sale' | 'exclusive';
export type ProductCategory = 'femme' | 'mouhajaba' | 'enfants' | 'kids';
export type ProductFilter   = ProductCategory | 'all';

export interface ProductImage {
  url:        string;
  filename:   string;
  isPrimary:  boolean;
  alt:        string;
  _id?:       string;
  order?:     number;           // ← drag-to-reorder index
}

export interface ProductCategoryRef {
  id:   string;
  name: string;
  tag?: string;
}

export interface Product {
  id:               string;
  _id?:             string;
  name:             string;
  category:         ProductCategoryRef | string;
  price:            number;
  oldPrice?:        number;
  badge?:           ProductBadge;
  badgeText?:       string;
  bgClass:          string;
  icon:             string;
  colors:           string[];
  delayClass?:      string;
  images?:          ProductImage[];
  coverImage?:      string;
  image?:           string;
  colorImages?:     Record<string, string>;   // ← color → image URL map
  createdAt?:       string;
  updatedAt?:       string;
  category_filter?: ProductFilter;
}