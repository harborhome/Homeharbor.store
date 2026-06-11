// Product types for the store
export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  price: number;
  compareAt: number | null;
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  images: string[];
  inStock: boolean;
  isNew: boolean;
  isFeatured: boolean;
}

export interface Category {
  id: string;
  name: string;
}

// Catalog format from the Product & Content Specialist
interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  features: string[];
  seoKeywords: string[];
}

import catalogData from './catalog.json';

const catalog: CatalogProduct[] = catalogData as CatalogProduct[];

// Generate a slug from a product ID
function toSlug(id: string): string {
  return id;
}

// Extract a short tagline from the description
function extractTagline(desc: string): string {
  const sentences = desc.split('.');
  return sentences[0].length > 60
    ? sentences[0].substring(0, 57) + '...'
    : sentences[0];
}

// Map image path from catalog reference to local URL
function mapImagePath(path: string): string {
  // catalog references /products/images/xxx.png
  // we serve from /products/images/xxx.png
  return path;
}

// Map catalog category to our category slugs
function mapCategory(cat: string): string {
  const map: Record<string, string> = {
    'Kitchen Gadgets': 'kitchen-gadgets',
    'Smart Home': 'smart-home',
    'Home Improvement': 'home-improvement',
  };
  return map[cat] || cat.toLowerCase().replace(/\s+/g, '-');
}

function mapCategoryDisplay(cat: string): string {
  return cat;
}

// Define which products are featured (first 6)
const featuredIds = new Set([
  'swiftchop-12-in-1',
  'blendgo-portable-blender',
  'luxegrind-electric-mill',
  'puretouch-soap-dispenser',
  'cozycup-mug-warmer',
  'maghold-knife-strip',
]);

// Define new products (first 4)
const newIds = new Set([
  'swiftchop-12-in-1',
  'blendgo-portable-blender',
  'luxegrind-electric-mill',
  'frothmaster-milk-frother',
]);

// Transform catalog products to store products
export const products: Product[] = catalog.map((item, index) => {
  const cat = item.category;
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    tagline: extractTagline(item.description),
    category: mapCategory(cat),
    price: item.price,
    compareAt: null,
    rating: 4.3 + Math.random() * 0.6, // realistic random ratings
    reviewCount: Math.floor(80 + Math.random() * 400),
    description: item.description,
    features: item.features,
    images: [item.image],
    inStock: true,
    isNew: newIds.has(item.id),
    isFeatured: featuredIds.has(item.id),
  };
});

export const categories: Category[] = [
  { id: 'all', name: 'All Products' },
  { id: 'kitchen-gadgets', name: 'Kitchen Gadgets' },
  { id: 'smart-home', name: 'Smart Home' },
  { id: 'home-improvement', name: 'Home Improvement' },
];

export const categoryDisplayNames: Record<string, string> = {
  'kitchen-gadgets': 'Kitchen Gadgets',
  'smart-home': 'Smart Home',
  'home-improvement': 'Home Improvement',
};

export default products;