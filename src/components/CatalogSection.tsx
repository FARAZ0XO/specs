import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FRAME_CATALOG } from '../data/frames';
import type {
  FrameCategory,
  FrameMaterial,
  FrameProduct,
  FrameStyle,
} from '../types/eyewear';
import {
  filterAndSortFrames,
  FRAME_CATEGORIES,
  FRAME_MATERIALS,
  FRAME_STYLES,
  hasActiveFilters,
  type CatalogFilterState,
  type SortOption,
} from '../utils/catalogFilter';
import { formatPKR } from '../utils/pricing';
import { FrameArtwork } from './FrameArtwork';

interface CatalogSectionProps {
  onSelectFrame: (frame: FrameProduct, colorwayId?: string) => void;
  onQuickAdd: (frame: FrameProduct, colorwayId: string) => void;
}

export function CatalogSection({
  onSelectFrame,
  onQuickAdd,
}: CatalogSectionProps) {
  const [filters, setFilters] = useState<CatalogFilterState>({
    query: '',
    category: 'All',
    style: 'All',
    material: 'All',
    sort: 'featured',
  });

  const [selectedColorways, setSelectedColorways] = useState<
    Record<string, string>
  >({});
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredFrames = useMemo(
    () => filterAndSortFrames(FRAME_CATALOG, filters),
    [filters],
  );

  const activeFilters = hasActiveFilters(filters);

  const resetFilters = () => {
    setFilters({
      query: '',
      category: 'All',
      style: 'All',
      material: 'All',
      sort: 'featured',
    });
  };

  return (
    <section id="frames" className="py-12 sm:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section header + search bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E7EB]">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111315] [text-wrap:balance]">
              Optical &amp; Sun Collection
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Filter by frame silhouette, raw material, or search by fit and SKU.
            </p>
          </div>

          {/* Search & sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search
                className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="frame-search-input" className="sr-only">
                Search frames by name, style, material, or SKU
              </label>
              <input
                id="frame-search-input"
                type="search"
                value={filters.query}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, query: e.target.value }))
                }
                placeholder="Search titanium, round, aviator..."
                className="w-full min-h-[44px] pl-10 pr-9 py-2 text-sm text-[#111315] placeholder:text-[#6B7280] bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F] focus:bg-white transition-colors"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, query: '' }))
                  }
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#111315] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="sr-only">
                Sort frames
              </label>
              <select
                id="sort-select"
                value={filters.sort}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sort: e.target.value as SortOption,
                  }))
                }
                className="min-h-[44px] px-3 py-2 text-sm text-[#111315] bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F] cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                aria-expanded={mobileFiltersOpen}
                className="md:hidden inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-sm font-medium text-[#111315] bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category tabs + Style & Material filter matrix */}
        <div className="py-6 space-y-4 border-b border-[#E5E7EB]">
          {/* Category segmented tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-xs font-medium text-[#6B7280] shrink-0">
              Category:
            </span>
            <div
              role="tablist"
              aria-label="Frame categories"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4F5F6] rounded-lg"
            >
              {FRAME_CATEGORIES.map((category: FrameCategory | 'All') => {
                const active = filters.category === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, category }))
                    }
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#111315] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111315]'
                    }`}
                  >
                    {category === 'All' ? 'All Frames' : category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Style & Material filters (always visible on md+, collapsible on mobile) */}
          <div
            className={`${
              mobileFiltersOpen ? 'flex' : 'hidden md:flex'
            } flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1`}
          >
            {/* Style buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-[#6B7280] mr-1">
                Style:
              </span>
              {FRAME_STYLES.map((style: FrameStyle | 'All') => {
                const active = filters.style === style;
                return (
                  <button
                    key={style}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilters((prev) => ({ ...prev, style }))}
                    className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                        : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#9CA3AF] hover:text-[#111315]'
                    }`}
                  >
                    {style === 'All' ? 'All Styles' : style}
                  </button>
                );
              })}
            </div>

            {/* Material buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-[#6B7280] mr-1">
                Material:
              </span>
              {FRAME_MATERIALS.map((material: FrameMaterial | 'All') => {
                const active = filters.material === material;
                return (
                  <button
                    key={material}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, material }))
                    }
                    className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#111315] text-white border-[#111315]'
                        : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#9CA3AF] hover:text-[#111315]'
                    }`}
                  >
                    {material === 'All' ? 'All Materials' : material}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Result summary & clear */}
          <div className="flex items-center justify-between text-xs text-[#4B5563] pt-1">
            <p className="tabular-nums" data-testid="catalog-count">
              Showing {filteredFrames.length} of {FRAME_CATALOG.length} frames
            </p>
            {activeFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#1E3A5F] hover:underline underline-offset-4 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredFrames.length === 0 ? (
          <div className="py-16 text-center max-w-md mx-auto space-y-4">
            <p className="font-display text-lg font-semibold text-[#111315]">
              No frames match that combination
            </p>
            <p className="text-sm text-[#4B5563]">
              Try clearing one of the style or material filters to view all
              available silhouettes.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] cursor-pointer"
            >
              Show All Frames
            </button>
          </div>
        ) : (
          <div
            data-testid="frame-grid"
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {filteredFrames.map((frame) => {
              const activeColorwayId =
                selectedColorways[frame.id] ?? frame.colorways[0].id;
              const activeColorway =
                frame.colorways.find((c) => c.id === activeColorwayId) ??
                frame.colorways[0];
              const showPhoto =
                Boolean(frame.image) &&
                !imageErrors[frame.id] &&
                activeColorwayId === frame.colorways[0].id;

              return (
                <article
                  key={frame.id}
                  className="group flex flex-col bg-white border border-[#E5E7EB] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  {/* 4:3 Uniform Studio Frame Backdrop */}
                  <button
                    type="button"
                    onClick={() => onSelectFrame(frame, activeColorway.id)}
                    aria-label={`Inspect ${frame.name} details`}
                    className="relative aspect-[4/3] w-full bg-[#F4F5F6] overflow-hidden flex items-center justify-center cursor-pointer text-left"
                  >
                    {showPhoto ? (
                      <img
                        src={frame.image}
                        alt={`${frame.name} in ${activeColorway.name}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImageErrors((prev) => ({
                            ...prev,
                            [frame.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#F4F5F6] to-[#EAECEF]">
                        <FrameArtwork
                          style={frame.style}
                          material={frame.material}
                          colorway={activeColorway}
                          tint={
                            frame.category === 'Sunglasses'
                              ? 'smoke'
                              : frame.category === 'Blue-Light'
                                ? 'blue-light'
                                : 'clear'
                          }
                          className="w-full max-w-[240px] h-auto transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="mt-2 font-mono text-[11px] text-[#6B7280]">
                          {activeColorway.name}
                        </span>
                      </div>
                    )}
                  </button>

                  {/* Card Details — Zero-Pill Discipline */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                        <span className="truncate">
                          {frame.material} · {frame.style}
                        </span>
                        {frame.tag && (
                          <span className="font-medium text-[#1E3A5F] shrink-0">
                            {frame.tag}
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            onSelectFrame(frame, activeColorway.id)
                          }
                          className="font-display text-base font-semibold text-[#111315] hover:text-[#1E3A5F] transition-colors text-left cursor-pointer"
                        >
                          {frame.name}
                        </button>
                        <span className="font-mono text-sm font-medium text-[#111315] tabular-nums shrink-0">
                          {formatPKR(frame.price)}
                        </span>
                      </div>

                      <p className="font-mono text-xs text-[#6B7280] tabular-nums">
                        {frame.measurements.lensWidth}-
                        {frame.measurements.bridgeWidth}-
                        {frame.measurements.templeLength} · {frame.weightGrams}g
                      </p>
                    </div>

                    {/* Colorway Swatches */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        {frame.colorways.map((cw) => {
                          const isSelected = cw.id === activeColorway.id;
                          return (
                            <button
                              key={cw.id}
                              type="button"
                              aria-label={`Select ${cw.name} finish for ${frame.name}`}
                              aria-pressed={isSelected}
                              onClick={() =>
                                setSelectedColorways((prev) => ({
                                  ...prev,
                                  [frame.id]: cw.id,
                                }))
                              }
                              className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                                isSelected
                                  ? 'ring-2 ring-[#1E3A5F] ring-offset-2 scale-105'
                                  : 'ring-1 ring-[#D1D5DB] hover:scale-105'
                              }`}
                              style={{ backgroundColor: cw.hex }}
                            />
                          );
                        })}
                        <span className="text-xs text-[#4B5563] ml-1 truncate max-w-[110px]">
                          {activeColorway.name}
                        </span>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => onSelectFrame(frame, activeColorway.id)}
                        className="inline-flex items-center justify-center min-h-[44px] px-3 py-2 text-xs font-medium text-[#111315] bg-[#F4F5F6] rounded-lg hover:bg-[#E5E7EB] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        View Details
                      </button>

                      <button
                        type="button"
                        onClick={() => onQuickAdd(frame, activeColorway.id)}
                        className="inline-flex items-center justify-center min-h-[44px] px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Add to Bag
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
