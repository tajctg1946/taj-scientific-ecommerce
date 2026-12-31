import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Layers, Package, Search, Tag } from 'lucide-react';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { formatBDT, getEffectivePrice, getPrimaryImage } from '../../utils/format';

export interface AutocompleteProduct {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  discountPrice?: number | null;
  images?: Array<{ url: string; isPrimary?: boolean }>;
  brand?: { name: string; slug?: string };
  manufacturer?: string;
}

export interface AutocompleteResult {
  products: AutocompleteProduct[];
  categories: Array<{ _id: string; name: string; slug: string }>;
  brands: Array<{ _id: string; name: string; slug: string }>;
}

/**
 * Highlights all case-insensitive occurrences of `query` inside `text`.
 */
export const HighlightMatch: React.FC<{ text: string; query: string; onGold?: boolean }> = ({
  text,
  query,
  onGold = false,
}) => {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={idx}
            className={
              onGold
                ? 'rounded-sm bg-brand-gold/25 px-0.5 font-bold text-brand-gold-dark group-hover:bg-white/25 group-hover:text-white'
                : 'rounded-sm bg-brand-gold-tint px-0.5 font-bold text-brand-gold-dark'
            }
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

/**
 * Live per-letter predictive search hook:
 * - Instant (0ms) local filtering of live MongoDB categories & brands from SiteContext
 * - Rapid (120ms) AbortController-protected backend query for matching products, SKUs & manufacturers
 */
export function useSearchPredictions(query: string) {
  const { categories: allCategories, brands: allBrands } = useSite();
  const [remoteProducts, setRemoteProducts] = useState<AutocompleteProduct[]>([]);
  const [remoteCategories, setRemoteCategories] = useState<Array<{ _id: string; name: string; slug: string }>>([]);
  const [remoteBrands, setRemoteBrands] = useState<Array<{ _id: string; name: string; slug: string }>>([]);
  const [searching, setSearching] = useState(false);
  const requestSeqRef = useRef(0);

  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  // Instant 0ms local prediction on every single keystroke for categories & brands
  const localCategories = useMemo(() => {
    if (!lower) return [];
    return allCategories
      .filter((c) => c.name.toLowerCase().includes(lower) || c.slug.toLowerCase().includes(lower))
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(lower) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(lower) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 6)
      .map((c) => ({ _id: c._id, name: c.name, slug: c.slug }));
  }, [allCategories, lower]);

  const localBrands = useMemo(() => {
    if (!lower) return [];
    return allBrands
      .filter((b) => b.name.toLowerCase().includes(lower) || b.slug.toLowerCase().includes(lower))
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(lower) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(lower) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 5)
      .map((b) => ({ _id: b._id, name: b.name, slug: b.slug }));
  }, [allBrands, lower]);

  // Live backend product/SKU/manufacturer prediction updating per letter with AbortController
  useEffect(() => {
    if (!trimmed) {
      setRemoteProducts([]);
      setRemoteCategories([]);
      setRemoteBrands([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const seq = ++requestSeqRef.current;
    setSearching(true);

    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.get('/products/autocomplete', {
          params: { q: trimmed },
          signal: controller.signal,
        });
        if (seq !== requestSeqRef.current) return;
        setRemoteProducts(data.products || []);
        setRemoteCategories(data.categories || []);
        setRemoteBrands(data.brands || []);
      } catch (err: any) {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
        if (seq !== requestSeqRef.current) return;
        setRemoteProducts([]);
      } finally {
        if (seq === requestSeqRef.current) {
          setSearching(false);
        }
      }
    }, 110);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  // Merge instant local matches with remote matches (deduplicated)
  const suggestions = useMemo<AutocompleteResult>(() => {
    const catMap = new Map<string, { _id: string; name: string; slug: string }>();
    for (const c of [...localCategories, ...remoteCategories]) {
      if (!catMap.has(c._id)) catMap.set(c._id, c);
    }

    const brandMap = new Map<string, { _id: string; name: string; slug: string }>();
    for (const b of [...localBrands, ...remoteBrands]) {
      if (!brandMap.has(b._id)) brandMap.set(b._id, b);
    }

    return {
      products: remoteProducts,
      categories: Array.from(catMap.values()).slice(0, 6),
      brands: Array.from(brandMap.values()).slice(0, 5),
    };
  }, [localCategories, remoteCategories, localBrands, remoteBrands, remoteProducts]);

  return { suggestions, searching };
}

interface PredictiveSearchDropdownProps {
  open: boolean;
  query: string;
  suggestions: AutocompleteResult;
  searching: boolean;
  compact?: boolean;
  onSelectCategory: (slug: string, name: string) => void;
  onSelectBrand: (slug: string, name: string) => void;
  onSelectProduct: () => void;
  onSubmitQuery: () => void;
}

export const PredictiveSearchDropdown: React.FC<PredictiveSearchDropdownProps> = ({
  open,
  query,
  suggestions,
  searching,
  compact = false,
  onSelectCategory,
  onSelectBrand,
  onSelectProduct,
  onSubmitQuery,
}) => {
  const trimmed = query.trim();
  const hasAny =
    suggestions.products.length > 0 ||
    suggestions.categories.length > 0 ||
    suggestions.brands.length > 0;

  return (
    <AnimatePresence>
      {open && trimmed.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.14 }}
          className={`absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[420px] overflow-y-auto rounded-lg border border-brand-slate-light bg-white shadow-xl ${
            compact ? 'min-w-[260px]' : ''
          }`}
        >
          {!hasAny && searching ? (
            <div className="px-4 py-5 text-center text-xs text-brand-slate">
              Searching predictions for &ldquo;{trimmed}&rdquo;...
            </div>
          ) : !hasAny ? (
            <div className="px-4 py-6 text-center">
              <p className="text-xs font-semibold text-brand-charcoal">
                No matching equipment for &ldquo;{trimmed}&rdquo;
              </p>
              <p className="mt-1 text-[11px] text-brand-slate">
                Try another product name, category, brand, or SKU.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-brand-slate-light/60">
              {/* Instant Predicted Categories */}
              {suggestions.categories.length > 0 && (
                <div className="p-2.5">
                  <p className="mb-1.5 px-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-slate">
                    Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.categories.map((cat) => (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => onSelectCategory(cat.slug, cat.name)}
                        className="group inline-flex items-center gap-1.5 rounded-md border border-brand-gold/80 bg-brand-gold-tint px-2.5 py-1 text-left text-xs font-medium text-brand-gold-dark transition-colors hover:border-brand-gold-dark hover:bg-brand-gold hover:text-white"
                      >
                        <Layers className="h-3 w-3 shrink-0 text-brand-gold-dark transition-colors group-hover:text-white" />
                        <span>
                          <HighlightMatch text={cat.name} query={trimmed} onGold />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Instant Predicted Brands */}
              {suggestions.brands.length > 0 && (
                <div className="p-2.5">
                  <p className="mb-1.5 px-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-slate">
                    Brands
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.brands.map((b) => (
                      <button
                        key={b._id}
                        type="button"
                        onClick={() => onSelectBrand(b.slug, b.name)}
                        className="group inline-flex items-center gap-1.5 rounded-md border border-brand-gold/80 bg-brand-gold-tint px-2.5 py-1 text-left text-xs font-medium text-brand-gold-dark transition-colors hover:border-brand-gold-dark hover:bg-brand-gold hover:text-white"
                      >
                        <Tag className="h-3 w-3 shrink-0 text-brand-gold-dark transition-colors group-hover:text-white" />
                        <span>
                          <HighlightMatch text={b.name} query={trimmed} onGold />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Predicted Products */}
              {suggestions.products.length > 0 && (
                <div className="p-2">
                  <div className="mb-1 flex items-center justify-between px-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">
                      Products
                    </p>
                    {searching && (
                      <span className="text-[10px] text-brand-slate">Updating...</span>
                    )}
                  </div>
                  <ul>
                    {suggestions.products.map((prod) => {
                      const thumb = getPrimaryImage(prod.images);
                      const price = getEffectivePrice(prod.price, prod.discountPrice);
                      return (
                        <li key={prod._id}>
                          <Link
                            to={`/products/${prod.slug}`}
                            onClick={onSelectProduct}
                            className="flex items-center gap-2.5 rounded-md px-2 py-2 transition-colors hover:bg-brand-primary-tint/50"
                          >
                            <div
                              className={`${
                                compact ? 'h-9 w-9' : 'h-10 w-10'
                              } shrink-0 overflow-hidden rounded border border-brand-slate-light bg-brand-surface p-1`}
                            >
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={prod.name}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <Package className="h-full w-full p-1 text-brand-slate/50" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-brand-charcoal sm:text-sm">
                                <HighlightMatch text={prod.name} query={trimmed} />
                              </p>
                              <p className="truncate text-[11px] text-brand-slate">
                                SKU: <HighlightMatch text={prod.sku} query={trimmed} />
                                {prod.brand?.name
                                  ? ` • ${prod.brand.name}`
                                  : prod.manufacturer
                                  ? ` • ${prod.manufacturer}`
                                  : ''}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-bold text-brand-primary tabular-nums sm:text-sm">
                              {formatBDT(price)}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Quick "Search all" footer action */}
              <div className="p-1.5">
                <button
                  type="button"
                  onClick={onSubmitQuery}
                  className="flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold text-brand-primary transition-colors hover:bg-brand-primary-tint/60"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>View all results for &ldquo;{trimmed}&rdquo;</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
