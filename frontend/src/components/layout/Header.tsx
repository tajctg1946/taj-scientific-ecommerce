import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingCart,
  User as UserIcon,
  Phone,
  Mail,
  Menu,
  X,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Package,
  Tag,
  Layers,
} from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { SearchBarMedicalBackdrop } from './StaticMedicalDecorations';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { formatBDT, getEffectivePrice, getPrimaryImage } from '../../utils/format';

interface AutocompleteResult {
  products: Array<{
    _id: string;
    name: string;
    slug: string;
    sku: string;
    price: number;
    discountPrice?: number | null;
    images?: Array<{ url: string; isPrimary?: boolean }>;
    brand?: { name: string };
  }>;
  categories: Array<{ _id: string; name: string; slug: string }>;
  brands: Array<{ _id: string; name: string; slug: string }>;
}

export const Header: React.FC = () => {
  const { settings, categories } = useSite();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isProductsPage = pathname === '/products';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topBannerVisible, setTopBannerVisible] = useState(true);
  const [bannerHeight, setBannerHeight] = useState(36);
  const topBannerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollYRef = useRef(0);
  const scrollAnchorYRef = useRef(0);
  const lastDirectionRef = useRef<'up' | 'down' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<AutocompleteResult | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const categoryBarRef = useRef<HTMLDivElement | null>(null);
  const catDragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const [isCategoryDragging, setIsCategoryDragging] = useState(false);

  const handleCategoryMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = categoryBarRef.current;
    if (!el) return;
    catDragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsCategoryDragging(true);
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const state = catDragStateRef.current;
      if (!state.active) return;
      const el = categoryBarRef.current;
      if (!el) return;
      const dx = e.clientX - state.startX;
      if (Math.abs(dx) > 4) {
        state.moved = true;
      }
      el.scrollLeft = state.startScrollLeft - dx;
    };

    const onMouseUp = () => {
      if (!catDragStateRef.current.active) return;
      catDragStateRef.current.active = false;
      setIsCategoryDragging(false);
      // Reset moved flag after the click phase completes
      window.setTimeout(() => {
        catDragStateRef.current.moved = false;
      }, 0);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleCategoryClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (catDragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  useEffect(() => {
    const measure = () => {
      if (topBannerRef.current) {
        setBannerHeight(topBannerRef.current.offsetHeight || 36);
      }
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY || 0;
    scrollAnchorYRef.current = lastScrollYRef.current;

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY || 0);
      const stepDelta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      if (currentY <= 12) {
        setTopBannerVisible(true);
        scrollAnchorYRef.current = currentY;
        lastDirectionRef.current = 'up';
        return;
      }

      if (stepDelta === 0) return;

      const direction: 'up' | 'down' = stepDelta > 0 ? 'down' : 'up';
      if (direction !== lastDirectionRef.current) {
        lastDirectionRef.current = direction;
        scrollAnchorYRef.current = currentY;
        return;
      }

      const distanceSinceTurn = Math.abs(currentY - scrollAnchorYRef.current);
      if (direction === 'down' && currentY > 72 && distanceSinceTurn >= 28) {
        setTopBannerVisible(false);
        scrollAnchorYRef.current = currentY;
      } else if (direction === 'up' && distanceSinceTurn >= 28) {
        setTopBannerVisible(true);
        scrollAnchorYRef.current = currentY;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    const q = searchTerm.trim();
    if (q.length < 1) {
      setSuggestions(null);
      return;
    }

    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await api.get('/products/autocomplete', { params: { q } });
        setSuggestions({
          products: data.products || [],
          categories: data.categories || [],
          brands: data.brands || [],
        });
      } catch {
        setSuggestions({ products: [], categories: [], brands: [] });
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const hasAnySuggestion =
    suggestions &&
    (suggestions.products.length > 0 || suggestions.categories.length > 0 || suggestions.brands.length > 0);

  return (
    <header
      style={{
        transform: topBannerVisible ? 'translateY(0px)' : `translateY(-${bannerHeight}px)`,
      }}
      className="sticky top-0 z-40 border-b border-brand-slate-light bg-white shadow-header transition-transform duration-300 ease-out will-change-transform"
    >
      {/* Top Corporate Info Strip — slides smoothly out via GPU transform without shifting page height */}
      <div
        ref={topBannerRef}
        className="bg-brand-primary-deep text-xs text-white/90"
      >
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2.5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={`tel:${settings.company.phone}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-brand-gold" />
              <span>{settings.company.phone}</span>
            </a>
            <a
              href={`mailto:${settings.company.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-brand-gold" />
              <span>{settings.company.email}</span>
            </a>
          </div>
          <div className="hidden items-center gap-4 text-white/80 sm:flex">
            <span>Nationwide Medical &amp; Scientific Distribution — Bangladesh (BDT ৳)</span>
          </div>
        </div>
      </div>

      {/* Primary Top Navigation */}
      <div className="container-page flex items-center justify-between gap-4 py-1.5 sm:py-2">
        <Link to="/" className="shrink-0 focus:outline-none" aria-label="Taj Scientific & Surgical Pvt. Ltd. Home">
          <BrandLogo heightClass="h-14 sm:h-16 lg:h-[78px]" />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {[
            { to: '/products', label: 'Products' },
            { to: '/about', label: 'About Us' },
            { to: '/media', label: 'Media & Newsletter' },
            { to: '/contact', label: 'Contact Us' },
            { to: '/faq', label: 'FAQ' },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-primary-tint text-brand-primary font-semibold'
                    : 'text-brand-charcoal hover:bg-brand-surface hover:text-brand-primary'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Account & Cart Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-md border border-brand-gold/40 bg-brand-gold-tint px-3 py-2 text-xs font-semibold text-brand-gold-dark transition-colors hover:bg-brand-gold/15 sm:inline-flex"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {isAuthenticated ? (
            <div className="hidden items-center gap-1 sm:flex">
              <Link
                to="/account"
                className="inline-flex items-center gap-2 rounded-md border border-brand-slate-light px-3 py-2 text-sm font-medium text-brand-charcoal transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-tint/50"
              >
                <UserIcon className="h-4 w-4 text-brand-primary" />
                <span className="max-w-[120px] truncate">{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="rounded-md p-2 text-brand-slate transition-colors hover:bg-brand-surface hover:text-red-600"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-1.5 rounded-md border border-brand-slate-light px-3.5 py-2 text-sm font-medium text-brand-charcoal transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-tint/50 sm:inline-flex"
            >
              <UserIcon className="h-4 w-4 text-brand-primary" />
              Account / Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-md bg-brand-primary px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-dark"
            aria-label="Open shopping cart"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-brand-gold px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums">
              {cart.itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-md border border-brand-slate-light p-2 text-brand-charcoal lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Prominent Search Bar Row */}
      <div
        className={`relative border-t py-2.5 ${
          isProductsPage
            ? 'border-brand-gold/45 bg-transparent'
            : 'border-brand-slate-light/70 bg-brand-surface/80'
        }`}
      >
        {isProductsPage && <SearchBarMedicalBackdrop />}
        <div className="container-page relative z-10" ref={searchBoxRef}>
          <form onSubmit={handleSearchSubmit} className="relative mx-auto max-w-3xl">
            <div className="flex overflow-hidden rounded-md border border-brand-slate-light bg-white shadow-sm focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/15">
              <div className="flex items-center pl-3.5 text-brand-slate">
                <Search className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search by product name, brand, category, or product model / SKU..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-brand-charcoal placeholder:text-brand-slate/75 focus:outline-none"
                aria-label="Search medical and scientific equipment"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSuggestions(null);
                  }}
                  className="px-2 text-brand-slate hover:text-brand-charcoal"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="submit"
                className="bg-brand-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-dark"
              >
                Search
              </button>
            </div>

            {/* Live Autocomplete Dropdown */}
            <AnimatePresence>
              {searchOpen && searchTerm.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[420px] overflow-y-auto rounded-lg border border-brand-slate-light bg-white shadow-xl"
                >
                  {searching ? (
                    <div className="px-4 py-6 text-center text-sm text-brand-slate">Searching catalogue...</div>
                  ) : !hasAnySuggestion ? (
                    <div className="px-4 py-6 text-center">
                      <p className="text-sm font-medium text-brand-charcoal">
                        No matching equipment found for &ldquo;{searchTerm.trim()}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-brand-slate">
                        Try searching by another keyword, SKU code, or contact us for special equipment sourcing.
                      </p>
                      <Link
                        to="/contact"
                        onClick={() => setSearchOpen(false)}
                        className="mt-3 inline-flex text-xs font-semibold text-brand-primary hover:underline"
                      >
                        Request product enquiry &rarr;
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-brand-slate-light/60">
                      {suggestions.categories.length > 0 && (
                        <div className="p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-brand-slate">
                            <Layers className="h-3.5 w-3.5" /> Categories
                          </p>
                          <div className="flex flex-wrap gap-1.5 px-1">
                            {suggestions.categories.map((cat) => (
                              <Link
                                key={cat._id}
                                to={`/products?category=${encodeURIComponent(cat.slug)}`}
                                onClick={() => setSearchOpen(false)}
                                className="rounded-md border border-brand-slate-light bg-brand-surface px-2.5 py-1 text-xs font-medium text-brand-charcoal hover:border-brand-primary hover:text-brand-primary"
                              >
                                {cat.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {suggestions.brands.length > 0 && (
                        <div className="p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-brand-slate">
                            <Tag className="h-3.5 w-3.5" /> Brands
                          </p>
                          <div className="flex flex-wrap gap-1.5 px-1">
                            {suggestions.brands.map((brand) => (
                              <Link
                                key={brand._id}
                                to={`/products?brand=${encodeURIComponent(brand.slug)}`}
                                onClick={() => setSearchOpen(false)}
                                className="rounded-md border border-brand-slate-light bg-brand-surface px-2.5 py-1 text-xs font-medium text-brand-charcoal hover:border-brand-primary hover:text-brand-primary"
                              >
                                {brand.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {suggestions.products.length > 0 && (
                        <div className="p-2">
                          <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-brand-slate">
                            Matching Products
                          </p>
                          <ul>
                            {suggestions.products.map((prod) => {
                              const thumb = getPrimaryImage(prod.images);
                              const price = getEffectivePrice(prod.price, prod.discountPrice);
                              return (
                                <li key={prod._id}>
                                  <Link
                                    to={`/products/${prod.slug}`}
                                    onClick={() => setSearchOpen(false)}
                                    className="flex items-center gap-3 rounded-md px-2.5 py-2 transition-colors hover:bg-brand-primary-tint/60"
                                  >
                                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-brand-slate-light/70 bg-brand-surface p-1">
                                      {thumb ? (
                                        <img src={thumb} alt={prod.name} className="h-full w-full object-contain" />
                                      ) : (
                                        <Package className="h-full w-full p-1.5 text-brand-slate/50" />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-sm font-medium text-brand-charcoal">{prod.name}</p>
                                      <p className="text-xs text-brand-slate">
                                        SKU: {prod.sku}
                                        {prod.brand?.name ? ` • ${prod.brand.name}` : ''}
                                      </p>
                                    </div>
                                    <span className="shrink-0 text-sm font-bold text-brand-primary tabular-nums">
                                      {formatBDT(price)}
                                    </span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                          <button
                            type="button"
                            onClick={handleSearchSubmit}
                            className="mt-1 flex w-full items-center justify-center gap-1 rounded-md py-2 text-xs font-semibold text-brand-primary hover:bg-brand-primary-tint/50"
                          >
                            View all results for &ldquo;{searchTerm.trim()}&rdquo;
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>

      {/* Dynamic Category Navigation Bar (grab-and-drag horizontal scroll, no visible scrollbar) */}
      {categories.length > 0 && (
        <div className="hidden border-t border-brand-slate-light/60 bg-white lg:block">
          <div className="container-page py-1">
            <div
              ref={categoryBarRef}
              onMouseDown={handleCategoryMouseDown}
              onClickCapture={handleCategoryClickCapture}
              className={`no-scrollbar flex select-none items-center gap-1.5 overflow-x-auto py-0.5 ${
                isCategoryDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <Link
                to="/products"
                draggable={false}
                className={`shrink-0 rounded px-2.5 py-1 text-sm font-semibold leading-tight text-brand-primary hover:bg-brand-primary-tint ${
                  isCategoryDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                All Equipment
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${encodeURIComponent(cat.slug)}`}
                  draggable={false}
                  className={`shrink-0 rounded px-2.5 py-1 text-sm font-medium leading-tight text-brand-body transition-colors hover:bg-brand-primary-tint hover:text-brand-primary ${
                    isCategoryDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-brand-slate-light bg-white lg:hidden"
          >
            <div className="container-page space-y-4 py-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/products', label: 'All Products' },
                  { to: '/about', label: 'About Us' },
                  { to: '/media', label: 'Media & Newsletter' },
                  { to: '/contact', label: 'Contact Us' },
                  { to: '/faq', label: 'FAQ' },
                  { to: '/cart', label: `Cart (${cart.itemCount})` },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-md border border-brand-slate-light/80 px-3 py-2 text-sm font-medium text-brand-charcoal hover:bg-brand-primary-tint hover:text-brand-primary"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              {categories.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-slate">
                    Equipment Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/products?category=${encodeURIComponent(cat.slug)}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-md bg-brand-surface px-3 py-1.5 text-xs font-medium text-brand-body hover:bg-brand-primary-tint hover:text-brand-primary"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 border-t border-brand-slate-light/70 pt-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-secondary flex-1"
                    >
                      <UserIcon className="h-4 w-4" /> My Account
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-gold flex-1"
                      >
                        <LayoutDashboard className="h-4 w-4" /> Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        setMobileMenuOpen(false);
                        await logout();
                        navigate('/');
                      }}
                      className="btn-secondary w-full text-red-600"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-primary flex-1"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-secondary flex-1"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
