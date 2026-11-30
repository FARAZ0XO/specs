import type {
  FrameCategory,
  FrameMaterial,
  FrameProduct,
  FrameStyle,
} from '../types/eyewear';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export interface CatalogFilterState {
  query: string;
  category: FrameCategory | 'All';
  style: FrameStyle | 'All';
  material: FrameMaterial | 'All';
  sort: SortOption;
}

export const FRAME_CATEGORIES: Array<FrameCategory | 'All'> = [
  'All',
  'Optical',
  'Sunglasses',
  'Blue-Light',
  'Kids',
];

export const FRAME_STYLES: Array<FrameStyle | 'All'> = [
  'All',
  'Round',
  'Square',
  'Aviator',
  'Cat-Eye',
  'Geometric',
  'Rimless',
];

export const FRAME_MATERIALS: Array<FrameMaterial | 'All'> = [
  'All',
  'Italian Acetate',
  'Japanese Titanium',
  'Stainless Steel',
  'TR-90 Ultralight',
  'Mixed Horn & Metal',
];

export function filterAndSortFrames(
  frames: FrameProduct[],
  filters: CatalogFilterState,
): FrameProduct[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const matched = frames.filter((frame) => {
    if (filters.category !== 'All' && frame.category !== filters.category) {
      return false;
    }
    if (filters.style !== 'All' && frame.style !== filters.style) {
      return false;
    }
    if (filters.material !== 'All' && frame.material !== filters.material) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchable = [
        frame.name,
        frame.sku,
        frame.brand,
        frame.category,
        frame.style,
        frame.material,
        frame.description,
        ...frame.faceShapes,
        ...frame.colorways.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();

      const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
      const matchesAllTokens = tokens.every((token) =>
        searchable.includes(token),
      );
      if (!matchesAllTokens) {
        return false;
      }
    }

    return true;
  });

  if (filters.sort === 'price-asc') {
    return [...matched].sort((a, b) => a.price - b.price);
  }
  if (filters.sort === 'price-desc') {
    return [...matched].sort((a, b) => b.price - a.price);
  }

  return matched;
}

export function hasActiveFilters(filters: CatalogFilterState): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.category !== 'All' ||
    filters.style !== 'All' ||
    filters.material !== 'All'
  );
}
