import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight, Package, ShieldCheck, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatBDT } from '../utils/format';
import { EmptyState } from '../components/ui/EmptyState';

export const CartPage: React.FC = () => {
  const {
    cart,
    loading,
    busyItemIds,
    isAnyCartUpdating,
    refreshCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [openingCheckout, setOpeningCheckout] = useState(false);

  const handleProceedToCheckout = async () => {
    setOpeningCheckout(true);
    try {
      await refreshCart();
      navigate('/checkout');
    } finally {
      setOpeningCheckout(false);
    }
  };

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-slate-light pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Your Order</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
            Shopping Cart ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})
          </h1>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-red-600 hover:underline"
          >
            Clear Cart
          </button>
        )}
      </div>

      {loading ? (
        <div className="mt-8 h-48 animate-pulse rounded-lg bg-slate-200/70" />
      ) : cart.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title="Your shopping cart is empty"
            description="Explore our medical, surgical, and laboratory equipment catalogue to add items to your cart."
            action={
              <Link to="/products" className="btn-primary">
                Browse Catalogue
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="card-surface overflow-hidden">
              <ul className="divide-y divide-brand-slate-light/70">
                {cart.items.map((item) => {
                  const isBusy = Boolean(busyItemIds[item.productId]);
                  return (
                  <li key={item.productId} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                    <Link
                      to={`/products/${item.slug}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-md border border-brand-slate-light/70 bg-brand-surface p-2"
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-brand-slate/50">
                          <Package className="h-7 w-7" />
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${item.slug}`}
                        className="font-heading text-base font-semibold text-brand-charcoal hover:text-brand-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-brand-slate">
                        SKU: {item.sku}
                        {item.brandName ? ` • ${item.brandName}` : ''}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                        <span className="font-semibold text-brand-primary tabular-nums">
                          {formatBDT(item.unitPrice)}
                        </span>
                        <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          In Stock
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="inline-flex items-center rounded-md border border-brand-slate-light bg-white">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="px-2.5 py-1.5 text-brand-slate hover:bg-brand-surface disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="flex min-w-[2.25rem] items-center justify-center text-center text-sm font-semibold tabular-nums">
                          {isBusy ? (
                            <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
                          ) : (
                            item.quantity
                          )}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy || item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="px-2.5 py-1.5 text-brand-slate hover:bg-brand-surface disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`font-heading text-base font-bold text-brand-charcoal tabular-nums transition-opacity ${
                            isBusy ? 'opacity-50' : ''
                          }`}
                        >
                          {formatBDT(item.lineTotal)}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => removeItem(item.productId)}
                          className="text-brand-slate transition-colors hover:text-red-600 disabled:opacity-40"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="card-surface sticky top-36 p-6">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">Order Summary</h2>
              <dl className="mt-4 space-y-2.5 border-b border-brand-slate-light/70 pb-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-brand-slate">Items ({cart.itemCount})</dt>
                  <dd className="font-semibold text-brand-charcoal tabular-nums">{formatBDT(cart.subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-brand-slate">Delivery Charge</dt>
                  <dd className="text-xs text-brand-slate">Calculated at checkout</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-heading text-base font-bold text-brand-charcoal">Estimated Subtotal</span>
                <span className="font-heading text-xl font-extrabold text-brand-primary tabular-nums">
                  {formatBDT(cart.subtotal)}
                </span>
              </div>

              <button
                type="button"
                disabled={openingCheckout || isAnyCartUpdating}
                onClick={handleProceedToCheckout}
                className="btn-primary mt-6 w-full py-3"
              >
                {openingCheckout || isAnyCartUpdating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{isAnyCartUpdating ? 'Updating Cart...' : 'Opening Checkout...'}</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {!isAuthenticated && (
                <p className="mt-3 text-center text-xs text-brand-slate">
                  You will be asked to sign in or register before completing your order.
                </p>
              )}

              <div className="mt-5 flex items-start gap-2 rounded-md bg-brand-surface p-3 text-xs text-brand-slate">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                <span>All prices and stock levels are verified directly against our live inventory during checkout.</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
