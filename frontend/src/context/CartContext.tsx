import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { extractErrorMessage, getEffectivePrice, getPrimaryImage } from '../utils/format';
import type { CartItem, CartState, Product } from '../types';

const GUEST_CART_KEY = 'taj_guest_cart_v1';

const EMPTY_CART: CartState = {
  items: [],
  subtotal: 0,
  itemCount: 0,
  currency: 'BDT',
};

function computeGuestTotals(items: CartItem[]): CartState {
  const normalized = items.map((item) => ({
    ...item,
    lineTotal: item.unitPrice * item.quantity,
  }));
  return {
    items: normalized,
    subtotal: normalized.reduce((s, i) => s + i.lineTotal, 0),
    itemCount: normalized.reduce((s, i) => s + i.quantity, 0),
    currency: 'BDT',
  };
}

function readGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

interface CartContextValue {
  cart: CartState;
  loading: boolean;
  busyItemIds: Record<string, boolean>;
  isAnyCartUpdating: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [busyItemIds, setBusyItemIds] = useState<Record<string, boolean>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);

  const setItemBusy = useCallback((productId: string, busy: boolean) => {
    setBusyItemIds((prev) => {
      if (busy) return { ...prev, [productId]: true };
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(computeGuestTotals(readGuestCart()));
      return;
    }
    setLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const { data } = await api.post('/cart/sync', {
          items: guestItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        });
        writeGuestCart([]);
        setCart(data.cart || EMPTY_CART);
      } else {
        const { data } = await api.get('/cart');
        setCart(data.cart || EMPTY_CART);
      }
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
  }, [authLoading, isAuthenticated, refreshCart]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      if (product.stock <= 0 || product.availabilityStatus === 'out_of_stock' || product.availabilityStatus === 'discontinued') {
        toast.error('This product is currently out of stock.');
        return;
      }

      if (!isAuthenticated) {
        const current = readGuestCart();
        const existingIdx = current.findIndex((i) => i.productId === product._id);
        const nextQty = existingIdx >= 0 ? current[existingIdx].quantity + quantity : quantity;
        if (nextQty > product.stock) {
          toast.error('Maximum available quantity reached for this item.');
          return;
        }
        const unitPrice = getEffectivePrice(product.price, product.discountPrice);
        const brandObj = typeof product.brand === 'object' && product.brand !== null ? product.brand : null;
        const catObj = typeof product.category === 'object' && product.category !== null ? product.category : null;

        const nextItem: CartItem = {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          sku: product.sku,
          brandName: brandObj?.name || '',
          categoryName: catObj?.name || '',
          image: getPrimaryImage(product.images),
          price: product.price,
          discountPrice: product.discountPrice,
          unitPrice,
          stock: product.stock,
          availabilityStatus: product.availabilityStatus,
          quantity: nextQty,
          lineTotal: unitPrice * nextQty,
        };

        const updated =
          existingIdx >= 0
            ? current.map((it, idx) => (idx === existingIdx ? nextItem : it))
            : [...current, nextItem];
        writeGuestCart(updated);
        setCart(computeGuestTotals(updated));
        toast.success(`Added "${product.name}" to cart.`);
        setDrawerOpen(true);
        return;
      }

      setItemBusy(product._id, true);
      try {
        const { data } = await api.post('/cart/items', { productId: product._id, quantity });
        setCart(data.cart || EMPTY_CART);
        toast.success(`Added "${product.name}" to cart.`);
        setDrawerOpen(true);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Could not add product to cart.'));
      } finally {
        setItemBusy(product._id, false);
      }
    },
    [isAuthenticated, toast, setItemBusy]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!isAuthenticated) {
        const current = readGuestCart();
        const target = current.find((i) => i.productId === productId);
        if (!target) return;
        if (quantity <= 0) {
          const filtered = current.filter((i) => i.productId !== productId);
          writeGuestCart(filtered);
          setCart(computeGuestTotals(filtered));
          return;
        }
        if (quantity > target.stock) {
          toast.error('Maximum available quantity reached for this item.');
          return;
        }
        const updated = current.map((i) =>
          i.productId === productId ? { ...i, quantity, lineTotal: i.unitPrice * quantity } : i
        );
        writeGuestCart(updated);
        setCart(computeGuestTotals(updated));
        return;
      }

      setItemBusy(productId, true);
      try {
        const { data } = await api.patch(`/cart/items/${productId}`, { quantity });
        setCart(data.cart || EMPTY_CART);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Could not update quantity.'));
      } finally {
        setItemBusy(productId, false);
      }
    },
    [isAuthenticated, toast, setItemBusy]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) {
        const filtered = readGuestCart().filter((i) => i.productId !== productId);
        writeGuestCart(filtered);
        setCart(computeGuestTotals(filtered));
        toast.info('Item removed from cart.');
        return;
      }

      setItemBusy(productId, true);
      try {
        const { data } = await api.delete(`/cart/items/${productId}`);
        setCart(data.cart || EMPTY_CART);
        toast.info('Item removed from cart.');
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Could not remove item.'));
      } finally {
        setItemBusy(productId, false);
      }
    },
    [isAuthenticated, toast, setItemBusy]
  );

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) {
      writeGuestCart([]);
      setCart(EMPTY_CART);
      return;
    }
    try {
      await api.delete('/cart');
      setCart(EMPTY_CART);
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  const isAnyCartUpdating = Object.keys(busyItemIds).length > 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        busyItemIds,
        isAnyCartUpdating,
        drawerOpen,
        setDrawerOpen,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
