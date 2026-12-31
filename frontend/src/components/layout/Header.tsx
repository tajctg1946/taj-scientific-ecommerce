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
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { ProductsSearchBackdrop } from './CashMemoWatermark';
import {
  PredictiveSearchDropdown,
  useSearchPredictions,
} from '../catalog/PredictiveSearchDropdown';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { splitPhoneNumbers, toTelHref } from '../../utils/format';

export const Header: React.FC = () => {
  const { settings, categories } = useSite();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isProductsPage = pathname === '/products';
  const selectedCategoryParam = isProductsPage ? new URLSearchParams(search).get('category') || '' : '';
  const isAllCategoriesProductsPage = isProductsPage && !selectedCategoryParam;
  const activeCategory = selectedCategoryParam
    ? categories.find((c) => c.slug === selectedCategoryParam || c._id === selectedCategoryParam) || null
    : null;
  const activeCategoryImage = activeCategory?.image?.url || '';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topBannerVisible, setTopBannerVisible] = useState(true);
  const [bannerHeight, setBannerHeight] = useState(36);
  const topBannerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollYRef = useRef(0);
  const scrollAnchorYRef = useRef(0);
  const lastDirectionRef = useRef<'up' | 'down' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const { suggestions, searching } = useSearchPredictions(searchTerm);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const categoryBarRef = useRef<HTMLDivElement | null>(null);
  const categoryItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const catDragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const [isCategoryDragging, setIsCategoryDragging] = useState(false);

  // Smoothly scroll the active category link into view inside the horizontal bar (horizontal only)
  useEffect(() => {
    if (!isProductsPage) return;
    const container = categoryBarRef.current;
    const activeKey = isAllCategoriesProductsPage ? '__all__' : selectedCategoryParam;
    const target = categoryItemRefs.current[activeKey];
    if (!container || !target) return;

    const targetLeft = target.offsetLeft;
    const targetRight = targetLeft + target.offsetWidth;
    const viewLeft = container.scrollLeft;
    const viewRight = viewLeft + container.clientWidth;
    const pad = 24;

    if (targetLeft < viewLeft + pad) {
      container.scrollTo({ left: Math.max(0, targetLeft - pad), behavior: 'smooth' });
    } else if (targetRight > viewRight - pad) {
      container.scrollTo({ left: targetRight - container.clientWidth + pad, behavior: 'smooth' });
    }
  }, [isProductsPage, isAllCategoriesProductsPage, selectedCategoryParam]);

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

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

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
            <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <Phone className="h-3.5 w-3.5 shrink-0 text-brand-gold" />
              {splitPhoneNumbers(settings.company.phone).map((num, idx, arr) => (
                <React.Fragment key={num}>
                  <a href={toTelHref(num)} className="whitespace-nowrap transition-colors hover:text-white">
                    {num}
                  </a>
                  {idx < arr.length - 1 && <span className="text-white/40">|</span>}
                </React.Fragment>
              ))}
            </div>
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
      <div className="relative border-t border-brand-slate-light/70 bg-white py-2.5">
        <ProductsSearchBackdrop
          mode={
            isAllCategoriesProductsPage
              ? 'all'
              : isProductsPage && activeCategoryImage
              ? 'category'
              : 'none'
          }
          categoryKey={activeCategory?.slug || selectedCategoryParam}
          imageUrl={activeCategoryImage}
          alt={activeCategory?.name || 'Category background'}
        />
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
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchOpen(false);
                }}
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
                    setSearchOpen(false);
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

            {/* Live Per-Letter Predictive Search Dropdown */}
            <PredictiveSearchDropdown
              open={searchOpen}
              query={searchTerm}
              suggestions={suggestions}
              searching={searching}
              onSelectCategory={(slug) => {
                setSearchOpen(false);
                setMobileMenuOpen(false);
                navigate(`/products?category=${encodeURIComponent(slug)}`);
              }}
              onSelectBrand={(slug) => {
                setSearchOpen(false);
                setMobileMenuOpen(false);
                navigate(`/products?brand=${encodeURIComponent(slug)}`);
              }}
              onSelectProduct={() => {
                setSearchOpen(false);
                setMobileMenuOpen(false);
              }}
              onSubmitQuery={() => handleSearchSubmit()}
            />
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
                ref={(el) => {
                  categoryItemRefs.current['__all__'] = el;
                }}
                draggable={false}
                className={`relative shrink-0 px-2.5 pb-1.5 pt-1 text-sm leading-tight transition-colors duration-200 ${
                  isAllCategoriesProductsPage
                    ? 'font-semibold text-brand-primary'
                    : 'font-medium text-brand-body hover:text-brand-primary'
                } ${isCategoryDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              >
                All Equipment
                {isAllCategoriesProductsPage && (
                  <motion.span
                    layoutId="active-category-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }}
                    className="pointer-events-none absolute bottom-0 left-2.5 right-2.5 h-[2px] rounded-full bg-brand-primary"
                  />
                )}
              </Link>
              {categories.map((cat) => {
                const isCatActive =
                  isProductsPage &&
                  (selectedCategoryParam === cat.slug || selectedCategoryParam === cat._id);
                return (
                  <Link
                    key={cat._id}
                    ref={(el) => {
                      categoryItemRefs.current[cat.slug] = el;
                      categoryItemRefs.current[cat._id] = el;
                    }}
                    to={`/products?category=${encodeURIComponent(cat.slug)}`}
                    draggable={false}
                    className={`relative shrink-0 px-2.5 pb-1.5 pt-1 text-sm leading-tight transition-colors duration-200 ${
                      isCatActive
                        ? 'font-semibold text-brand-primary'
                        : 'font-medium text-brand-body hover:text-brand-primary'
                    } ${isCategoryDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                  >
                    {cat.name}
                    {isCatActive && (
                      <motion.span
                        layoutId="active-category-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }}
                        className="pointer-events-none absolute bottom-0 left-2.5 right-2.5 h-[2px] rounded-full bg-brand-primary"
                      />
                    )}
                  </Link>
                );
              })}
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
