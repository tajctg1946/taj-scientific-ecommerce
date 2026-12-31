import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X, ChevronLeft, ChevronRight, ChevronDown, Search } from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import type { PaginationMeta, Product } from '../types';
import { ProductCard } from '../components/catalog/ProductCard';
import {
  PredictiveSearchDropdown,
  useSearchPredictions,
} from '../components/catalog/PredictiveSearchDropdown';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, brands } = useSite();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const availability = searchParams.get('availability') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);
  const [localSearch, setLocalSearch] = useState(q);
  const [sidebarSearchOpen, setSidebarSearchOpen] = useState(false);
  const sidebarSearchRef = useRef<HTMLDivElement | null>(null);
  const { suggestions: sidebarSuggestions, searching: sidebarSearching } =
    useSearchPredictions(localSearch);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (sidebarSearchRef.current && !sidebarSearchRef.current.contains(e.target as Node)) {
        setSidebarSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    setLocalMin(minPrice);
    setLocalMax(maxPrice);
    setLocalSearch(q);
  }, [minPrice, maxPrice, q]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products', {
          params: {
            q: q || undefined,
            category: category || undefined,
            brand: brand || undefined,
            availability: availability || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            sort,
            page,
            limit: 12,
          },
        });
        if (!active) return;
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 });
      } catch {
        if (!active) return;
        setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProducts();
    return () => {
      active = false;
    };
  }, [q, category, brand, availability, minPrice, maxPrice, sort, page]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const applyPriceFilter = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (localMin) next.set('minPrice', localMin);
    else next.delete('minPrice');
    if (localMax) next.set('maxPrice', localMax);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
    setMobileFiltersOpen(false);
  };

  const activeCategoryObj = categories.find((c) => c.slug === category || c._id === category);
  const activeBrandObj = brands.find((b) => b.slug === brand || b._id === brand);
  const hasFilters = Boolean(q || category || brand || availability || minPrice || maxPrice);

  const FilterPanel = (
    <div className="space-y-6">
      {/* Search within catalogue (Live Per-Letter Predictions) */}
      <div ref={sidebarSearchRef} className="relative">
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-slate">
          Keyword / SKU
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSidebarSearchOpen(false);
            updateParam('q', localSearch.trim());
            setMobileFiltersOpen(false);
          }}
          className="mt-2 flex gap-1.5"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={localSearch}
              onFocus={() => setSidebarSearchOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setSidebarSearchOpen(false);
              }}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setSidebarSearchOpen(true);
              }}
              placeholder="Name, model, SKU..."
              className="input-field py-2 pr-7 text-xs"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setSidebarSearchOpen(false);
                  if (q) updateParam('q', '');
                }}
                aria-label="Clear keyword"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-charcoal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button type="submit" className="btn-primary px-3 py-2 text-xs" aria-label="Apply search">
            <Search className="h-3.5 w-3.5" />
          </button>
        </form>

        <PredictiveSearchDropdown
          open={sidebarSearchOpen}
          query={localSearch}
          suggestions={sidebarSuggestions}
          searching={sidebarSearching}
          compact
          onSelectCategory={(slug) => {
            setSidebarSearchOpen(false);
            setLocalSearch('');
            const next = new URLSearchParams(searchParams);
            next.set('category', slug);
            next.delete('q');
            next.delete('page');
            setSearchParams(next);
            setMobileFiltersOpen(false);
          }}
          onSelectBrand={(slug) => {
            setSidebarSearchOpen(false);
            setLocalSearch('');
            const next = new URLSearchParams(searchParams);
            next.set('brand', slug);
            next.delete('q');
            next.delete('page');
            setSearchParams(next);
            setMobileFiltersOpen(false);
          }}
          onSelectProduct={() => {
            setSidebarSearchOpen(false);
            setMobileFiltersOpen(false);
          }}
          onSubmitQuery={() => {
            setSidebarSearchOpen(false);
            updateParam('q', localSearch.trim());
            setMobileFiltersOpen(false);
          }}
        />
      </div>

      {/* Category Filter Dropdown */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Category</h3>
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => setCategoryDropdownOpen((prev) => !prev)}
            aria-expanded={categoryDropdownOpen}
            className="flex w-full items-center justify-between gap-2 rounded-md border border-brand-slate-light bg-brand-primary-tint/70 px-3 py-2 text-left text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary/50 hover:bg-brand-primary-tint"
          >
            <span className="truncate">{activeCategoryObj ? activeCategoryObj.name : 'All Categories'}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                categoryDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {categoryDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="mt-1.5 max-h-72 space-y-1 overflow-y-auto rounded-md border border-brand-slate-light/80 bg-white p-1.5 shadow-sm">
                  <button
                    type="button"
                    onClick={() => {
                      updateParam('category', '');
                      setCategoryDropdownOpen(false);
                      setMobileFiltersOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
                      !category
                        ? 'bg-brand-primary-tint font-semibold text-brand-primary'
                        : 'text-brand-body hover:bg-brand-surface'
                    }`}
                  >
                    <span>All Categories</span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => {
                        updateParam('category', cat.slug);
                        setCategoryDropdownOpen(false);
                        setMobileFiltersOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
                        category === cat.slug || category === cat._id
                          ? 'bg-brand-primary-tint font-semibold text-brand-primary'
                          : 'text-brand-body hover:bg-brand-surface'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-xs text-brand-slate">{cat.productCount ?? 0}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Brand Filter */}
      {brands.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Brand</h3>
          <div className="mt-2.5 space-y-1">
            <button
              type="button"
              onClick={() => {
                updateParam('brand', '');
                setMobileFiltersOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
                !brand ? 'bg-brand-primary-tint font-semibold text-brand-primary' : 'text-brand-body hover:bg-brand-surface'
              }`}
            >
              <span>All Brands</span>
            </button>
            {brands.map((b) => (
              <button
                key={b._id}
                type="button"
                onClick={() => {
                  updateParam('brand', b.slug);
                  setMobileFiltersOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
                  brand === b.slug || brand === b._id
                    ? 'bg-brand-primary-tint font-semibold text-brand-primary'
                    : 'text-brand-body hover:bg-brand-surface'
                }`}
              >
                <span className="truncate">{b.name}</span>
                <span className="text-xs text-brand-slate">{b.productCount ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Availability Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Availability</h3>
        <div className="mt-2 space-y-1.5">
          {[
            { value: '', label: 'All Items' },
            { value: 'in_stock', label: 'In Stock' },
            { value: 'preorder', label: 'Pre-Order' },
            { value: 'out_of_stock', label: 'Out of Stock' },
          ].map((opt) => (
            <label key={opt.value || 'all'} className="flex cursor-pointer items-center gap-2 text-sm text-brand-body">
              <input
                type="radio"
                name="availability"
                checked={availability === opt.value}
                onChange={() => {
                  updateParam('availability', opt.value);
                  setMobileFiltersOpen(false);
                }}
                className="h-4 w-4 accent-brand-primary"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range Filter (BDT) */}
      <form onSubmit={applyPriceFilter}>
        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Price Range (BDT ৳)</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            placeholder="Min ৳"
            className="input-field py-2 text-xs"
          />
          <input
            type="number"
            min={0}
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            placeholder="Max ৳"
            className="input-field py-2 text-xs"
          />
        </div>
        <button type="submit" className="btn-secondary mt-2.5 w-full py-2 text-xs">
          Apply Price Filter
        </button>
      </form>

      {hasFilters && (
        <button type="button" onClick={clearAllFilters} className="w-full text-center text-xs font-semibold text-red-600 hover:underline">
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="container-page py-8 lg:py-10">
      {/* Page Title Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-brand-slate-light pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Product Catalogue</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${category || 'all'}-${brand || 'all'}-${q || ''}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                {activeCategoryObj
                  ? activeCategoryObj.name
                  : activeBrandObj
                  ? `${activeBrandObj.name} Equipment`
                  : q
                  ? `Search Results for "${q}"`
                  : 'All Medical & Scientific Equipment'}
              </h1>
              <p className="mt-1 text-sm text-brand-slate">
                {loading ? 'Loading products...' : `${pagination.total} product(s) found`}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="btn-secondary lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input-field w-auto min-w-[180px] py-2 text-sm"
            aria-label="Sort products"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasFilters && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {q && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-tint px-3 py-1 text-xs font-medium text-brand-primary">
              Search: {q}
              <button type="button" onClick={() => updateParam('q', '')} aria-label="Remove search filter">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {activeCategoryObj && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-tint px-3 py-1 text-xs font-medium text-brand-primary">
              Category: {activeCategoryObj.name}
              <button type="button" onClick={() => updateParam('category', '')} aria-label="Remove category filter">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {activeBrandObj && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-tint px-3 py-1 text-xs font-medium text-brand-primary">
              Brand: {activeBrandObj.name}
              <button type="button" onClick={() => updateParam('brand', '')} aria-label="Remove brand filter">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {availability && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-tint px-3 py-1 text-xs font-medium text-brand-primary">
              Availability: {availability.replace('_', ' ')}
              <button type="button" onClick={() => updateParam('availability', '')} aria-label="Remove availability filter">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {(minPrice || maxPrice) && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-tint px-3 py-1 text-xs font-medium text-brand-primary">
              Price: {minPrice ? `৳${minPrice}` : '৳0'} – {maxPrice ? `৳${maxPrice}` : 'Any'}
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('minPrice');
                  next.delete('maxPrice');
                  setSearchParams(next);
                }}
                aria-label="Remove price filter"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          <button type="button" onClick={clearAllFilters} className="text-xs font-semibold text-brand-slate hover:text-brand-primary">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-7 grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="card-surface sticky top-36 p-5">{FilterPanel}</div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : (
            <motion.div
              key={`${category || 'all'}-${brand || 'all'}-${q || ''}-${availability || ''}-${sort}-${page}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {products.length === 0 ? (
                <EmptyState
                  title="No Equipment Found"
                  description={
                    hasFilters
                      ? 'No products matched your selected filters. Try adjusting or clearing your search criteria.'
                      : 'No published products are currently listed in the catalogue.'
                  }
                  action={
                    hasFilters ? (
                      <button type="button" onClick={clearAllFilters} className="btn-primary">
                        Clear Filters
                      </button>
                    ) : undefined
                  }
                />
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={pagination.page <= 1}
                        onClick={() => updateParam('page', String(pagination.page - 1))}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <ChevronLeft className="h-4 w-4" /> Previous
                      </button>
                      <span className="px-3 text-sm font-medium text-brand-slate tabular-nums">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => updateParam('page', String(pagination.page + 1))}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        Next <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-brand-charcoal/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white p-5 shadow-2xl overflow-y-auto">
            <div className="mb-4 flex items-center justify-between border-b border-brand-slate-light pb-3">
              <h2 className="font-heading text-base font-bold text-brand-charcoal">Filter Products</h2>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
