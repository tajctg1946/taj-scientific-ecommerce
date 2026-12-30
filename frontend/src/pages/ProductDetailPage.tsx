import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle2,
  PhoneCall,
  Package,
  Building,
  Globe2,
  Layers,
  Tag,
  ShieldCheck,
} from 'lucide-react';
import api from '../services/api';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';
import { formatBDT, getAvailabilityLabel, getEffectivePrice } from '../utils/format';
import { ProductCard } from '../components/catalog/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { settings } = useSite();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${slug}`);
        if (!active) return;
        setProduct(data.product || null);
        setRelated(data.relatedProducts || []);
        const primaryIdx = (data.product?.images || []).findIndex((i: { isPrimary?: boolean }) => i.isPrimary);
        setSelectedImage(primaryIdx >= 0 ? primaryIdx : 0);
        setQuantity(1);
      } catch {
        if (!active) return;
        setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (slug) load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container-page py-10">
        <div className="grid gap-8 lg:grid-cols-12 animate-pulse">
          <div className="lg:col-span-6">
            <div className="aspect-square rounded-lg bg-slate-200/80" />
          </div>
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-8 w-3/4 rounded bg-slate-200" />
            <div className="h-6 w-40 rounded bg-slate-200" />
            <div className="h-24 w-full rounded bg-slate-200/70" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-14">
        <EmptyState
          title="Product Not Found"
          description="The requested medical equipment item may have been removed or unpublished."
          action={
            <Link to="/products" className="btn-primary">
              Back to Catalogue
            </Link>
          }
        />
      </div>
    );
  }

  const categoryObj = typeof product.category === 'object' && product.category !== null ? product.category : null;
  const brandObj = typeof product.brand === 'object' && product.brand !== null ? product.brand : null;
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const hasDiscount =
    product.discountPrice !== null && product.discountPrice !== undefined && product.discountPrice < product.price;
  const availability = getAvailabilityLabel(product.availabilityStatus, product.stock);
  const canOrder =
    product.stock > 0 && product.availabilityStatus !== 'out_of_stock' && product.availabilityStatus !== 'discontinued';
  const activeImg = product.images?.[selectedImage]?.url || product.images?.[0]?.url || '';

  // Group dynamic specifications by group name
  const specGroups = (product.specifications || []).reduce<Record<string, typeof product.specifications>>(
    (acc, spec) => {
      const grp = spec.group || 'General Specifications';
      if (!acc[grp]) acc[grp] = [];
      acc[grp].push(spec);
      return acc;
    },
    {}
  );

  return (
    <div className="container-page py-8 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-brand-slate">
        <Link to="/" className="hover:text-brand-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-brand-primary">
          Products
        </Link>
        {categoryObj && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to={`/products?category=${encodeURIComponent(categoryObj.slug)}`} className="hover:text-brand-primary">
              {categoryObj.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-brand-charcoal">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="card-surface overflow-hidden p-4">
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-brand-surface p-4">
              {activeImg ? (
                <img src={activeImg} alt={product.name} className="max-h-full max-w-full object-contain" />
              ) : (
                <div className="flex flex-col items-center text-brand-slate/60">
                  <Package className="h-14 w-14 stroke-[1.5]" />
                  <span className="mt-2 text-xs">No product image available</span>
                </div>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-2.5">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img.url}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square overflow-hidden rounded-md border bg-brand-surface p-1.5 transition-all ${
                      selectedImage === idx
                        ? 'border-brand-primary ring-2 ring-brand-primary/20'
                        : 'border-brand-slate-light hover:border-brand-primary/40'
                    }`}
                  >
                    <img src={img.url} alt={img.alt || product.name} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Core Product Information */}
        <div className="lg:col-span-6">
          <div className="card-surface p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {brandObj && (
                  <Link
                    to={`/products?brand=${encodeURIComponent(brandObj.slug)}`}
                    className="rounded bg-brand-primary-tint px-2.5 py-1 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft"
                  >
                    {brandObj.name}
                  </Link>
                )}
                <span className="rounded border border-brand-slate-light bg-brand-surface px-2.5 py-1 font-mono text-xs text-brand-slate">
                  SKU: {product.sku}
                </span>
              </div>
              <span
                className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                  availability.tone === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : availability.tone === 'warning'
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {availability.label}
              </span>
            </div>

            <h1 className="mt-4 font-heading text-2xl font-bold leading-tight text-brand-charcoal sm:text-3xl">
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className="mt-3 text-sm leading-relaxed text-brand-body">{product.shortDescription}</p>
            )}

            {/* Pricing */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-brand-slate-light/70 py-4 tabular-nums">
              <span className="font-heading text-3xl font-extrabold text-brand-primary">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-brand-slate line-through">{formatBDT(product.price)}</span>
                  <span className="rounded bg-brand-gold-tint px-2 py-0.5 text-xs font-bold text-brand-gold-dark">
                    Save {formatBDT(product.price - effectivePrice)}
                  </span>
                </>
              )}
              <span className="ml-auto text-xs text-brand-slate">Currency: BDT</span>
            </div>

            {/* Metadata Grid */}
            <dl className="mt-5 grid grid-cols-2 gap-3 text-xs sm:text-sm">
              {categoryObj && (
                <div className="flex items-start gap-2">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                  <div>
                    <dt className="text-brand-slate">Category</dt>
                    <dd className="font-medium text-brand-charcoal">
                      {categoryObj.name}
                      {product.subcategory ? ` / ${product.subcategory}` : ''}
                    </dd>
                  </div>
                </div>
              )}
              {product.instrumentType && (
                <div className="flex items-start gap-2">
                  <Tag className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                  <div>
                    <dt className="text-brand-slate">Instrument Type</dt>
                    <dd className="font-medium text-brand-charcoal">{product.instrumentType}</dd>
                  </div>
                </div>
              )}
              {product.manufacturer && (
                <div className="flex items-start gap-2">
                  <Building className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                  <div>
                    <dt className="text-brand-slate">Manufacturer</dt>
                    <dd className="font-medium text-brand-charcoal">{product.manufacturer}</dd>
                  </div>
                </div>
              )}
              {product.countryOfOrigin && (
                <div className="flex items-start gap-2">
                  <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                  <div>
                    <dt className="text-brand-slate">Country of Origin</dt>
                    <dd className="font-medium text-brand-charcoal">{product.countryOfOrigin}</dd>
                  </div>
                </div>
              )}
            </dl>

            {/* Quantity & Add to Cart */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-md border border-brand-slate-light bg-white">
                <button
                  type="button"
                  disabled={!canOrder || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-brand-slate hover:bg-brand-surface disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, product.stock)}
                  value={quantity}
                  onChange={(e) => {
                    const val = Number.parseInt(e.target.value, 10);
                    if (!Number.isNaN(val)) {
                      setQuantity(Math.min(Math.max(1, val), Math.max(1, product.stock)));
                    }
                  }}
                  className="w-14 border-x border-brand-slate-light/70 py-2 text-center text-sm font-semibold tabular-nums focus:outline-none"
                  aria-label="Order quantity"
                />
                <button
                  type="button"
                  disabled={!canOrder || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3 py-2.5 text-brand-slate hover:bg-brand-surface disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!canOrder}
                onClick={() => addToCart(product, quantity)}
                className="btn-primary flex-1 py-3"
              >
                <ShoppingCart className="h-4 w-4" />
                {canOrder ? 'Add to Cart' : 'Currently Unavailable'}
              </button>
            </div>

            {canOrder && (
              <p className="mt-2.5 text-xs text-brand-slate">
                Available inventory: <strong className="text-brand-charcoal">{product.stock} unit(s)</strong>
              </p>
            )}

            {/* Direct Institutional Enquiry Box */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-brand-primary/20 bg-brand-primary-tint/70 p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" />
                <div>
                  <p className="text-xs font-bold text-brand-charcoal">Need bulk supply or institutional quotation?</p>
                  <p className="text-xs text-brand-slate">
                    Call {settings.company.phone} or email {settings.company.email}
                  </p>
                </div>
              </div>
              <Link to="/contact" className="btn-secondary px-3.5 py-1.5 text-xs">
                <PhoneCall className="h-3.5 w-3.5 text-brand-primary" />
                Enquire Now
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Description, Features & Dynamic Technical Specifications */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="card-surface p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">Product Description</h2>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-brand-body">
              {product.description}
            </div>
          </div>

          {product.features && product.features.length > 0 && (
            <div className="card-surface p-6">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">Key Features</h2>
              <ul className="mt-4 space-y-2.5">
                {product.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-brand-body">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="card-surface p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">Technical Specifications</h2>
            {Object.keys(specGroups).length === 0 ? (
              <p className="mt-3 text-sm text-brand-slate">
                Contact our sales team at {settings.company.phone} for full manufacturer specification sheets.
              </p>
            ) : (
              <div className="mt-4 space-y-5">
                {Object.entries(specGroups).map(([groupName, specs]) => (
                  <div key={groupName}>
                    {Object.keys(specGroups).length > 1 && (
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-primary">
                        {groupName}
                      </h3>
                    )}
                    <div className="overflow-hidden rounded-md border border-brand-slate-light">
                      <table className="w-full text-left text-sm">
                        <tbody className="divide-y divide-brand-slate-light/70">
                          {specs.map((spec, idx) => (
                            <tr key={`${spec.label}-${idx}`} className={idx % 2 === 0 ? 'bg-brand-surface/60' : 'bg-white'}>
                              <th className="w-2/5 px-3.5 py-2.5 text-xs font-semibold text-brand-slate">
                                {spec.label}
                              </th>
                              <td className="px-3.5 py-2.5 text-xs font-medium text-brand-charcoal">
                                {spec.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-heading text-2xl font-bold text-brand-charcoal">Related Equipment</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
