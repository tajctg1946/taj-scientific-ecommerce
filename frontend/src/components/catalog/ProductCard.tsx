import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Eye, Package, BellRing, Loader2 } from 'lucide-react';
import type { Product } from '../../types';
import { formatBDT, getAvailabilityLabel, getEffectivePrice, getPrimaryImage, hasValidDiscount } from '../../utils/format';
import { useCart } from '../../context/CartContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, busyItemIds } = useCart();
  const isAdding = Boolean(busyItemIds[product._id]);
  const primaryImage = getPrimaryImage(product.images);
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const hasDiscount = hasValidDiscount(product.price, product.discountPrice);
  const brandName = typeof product.brand === 'object' && product.brand !== null ? product.brand.name : '';
  const availability = getAvailabilityLabel(product.availabilityStatus, product.stock);
  const canAdd =
    product.stock > 0 && product.availabilityStatus !== 'out_of_stock' && product.availabilityStatus !== 'discontinued';

  const toneClass =
    availability.tone === 'success'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : availability.tone === 'warning'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : availability.tone === 'danger'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className="group card-surface flex h-full flex-col overflow-hidden transition-shadow hover:shadow-card-hover"
    >
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden border-b border-brand-slate-light/60 bg-[#F4F7F8]"
      >
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-brand-slate/60">
            <Package className="h-10 w-10 stroke-[1.5]" />
            <span className="mt-1.5 text-xs">No image uploaded</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isFeatured && (
            <span className="rounded bg-brand-gold px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
              Featured
            </span>
          )}
          {hasDiscount && (
            <span className="rounded bg-brand-primary px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              -{Math.round(((product.price - effectivePrice) / product.price) * 100)}%
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-brand-slate">
          <span className="truncate font-medium uppercase tracking-wide">
            {brandName || product.manufacturer || 'Medical Equipment'}
          </span>
          <span className="shrink-0 font-mono text-[11px] text-brand-slate/80">{product.sku}</span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 font-heading text-[15px] font-semibold leading-snug text-brand-charcoal transition-colors hover:text-brand-primary"
        >
          {product.name}
        </Link>

        {product.shortDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-brand-slate">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="font-heading text-lg font-bold text-brand-primary">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-brand-slate line-through">{formatBDT(product.price)}</span>
              )}
            </div>
            <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${toneClass}`}>
              {availability.label}
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <Link
              to={`/products/${product.slug}`}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <Eye className="h-3.5 w-3.5" />
              View Details
            </Link>
            {canAdd ? (
              <button
                type="button"
                disabled={isAdding}
                onClick={() => addToCart(product, 1)}
                className="btn-primary px-3 py-2 text-xs"
              >
                {isAdding ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to Cart
                  </>
                )}
              </button>
            ) : product.availabilityStatus !== 'discontinued' ? (
              <Link
                to={`/products/${product.slug}#request-stock`}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-brand-gold bg-brand-gold-tint px-3 py-2 text-xs font-semibold text-brand-gold-dark transition-colors hover:bg-brand-gold hover:text-white"
              >
                <BellRing className="h-3.5 w-3.5" />
                Request Stock
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="btn-primary px-3 py-2 text-xs opacity-50"
              >
                Unavailable
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
