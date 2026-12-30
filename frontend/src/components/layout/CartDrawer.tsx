import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Package } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatBDT } from '../../utils/format';

export const CartDrawer: React.FC = () => {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-brand-charcoal/45 backdrop-blur-[1px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.24 }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-brand-slate-light px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-brand-primary" />
                <h2 className="font-heading text-base font-bold text-brand-charcoal">
                  Shopping Cart ({cart.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-md p-1.5 text-brand-slate transition-colors hover:bg-brand-surface hover:text-brand-charcoal"
                aria-label="Close cart drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary-tint text-brand-primary">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="font-heading text-base font-semibold text-brand-charcoal">Your cart is empty</p>
                  <p className="mt-1 max-w-xs text-sm text-brand-slate">
                    Browse our medical and scientific equipment catalogue to add items.
                  </p>
                  <Link
                    to="/products"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-primary mt-5"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-brand-slate-light/70">
                  {cart.items.map((item) => (
                    <li key={item.productId} className="flex gap-3.5 py-4">
                      <Link
                        to={`/products/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-md border border-brand-slate-light/70 bg-brand-surface p-1.5"
                      >
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-brand-slate/50">
                            <Package className="h-6 w-6" />
                          </div>
                        )}
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="line-clamp-2 text-sm font-semibold text-brand-charcoal hover:text-brand-primary"
                        >
                          {item.name}
                        </Link>
                        <span className="mt-0.5 text-xs text-brand-slate">
                          {formatBDT(item.unitPrice)} each
                        </span>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded border border-brand-slate-light">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="px-2 py-1 text-brand-slate hover:bg-brand-surface hover:text-brand-charcoal"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[2rem] text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= item.stock}
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="px-2 py-1 text-brand-slate hover:bg-brand-surface hover:text-brand-charcoal disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-bold text-brand-primary tabular-nums">
                              {formatBDT(item.lineTotal)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeItem(item.productId)}
                              className="text-brand-slate hover:text-red-600"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="border-t border-brand-slate-light bg-brand-surface/70 px-5 py-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-brand-slate">Subtotal (BDT)</span>
                  <span className="font-heading text-lg font-bold text-brand-charcoal tabular-nums">
                    {formatBDT(cart.subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-brand-slate">
                  Delivery charges are calculated at checkout based on your district and area.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-secondary w-full"
                  >
                    View Cart
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-primary w-full"
                  >
                    Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
