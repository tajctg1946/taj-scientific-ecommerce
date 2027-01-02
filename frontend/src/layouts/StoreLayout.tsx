import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { CartDrawer } from '../components/layout/CartDrawer';
import { FloatingChatWidget } from '../components/chat/FloatingChatWidget';
import { ProductsSideBackdrops } from '../components/layout/CashMemoWatermark';
import { useSite } from '../context/SiteContext';

export const StoreLayout: React.FC = () => {
  const { pathname, search } = useLocation();
  const { categories } = useSite();
  const isProductsPage = pathname === '/products';
  const selectedCategoryParam = isProductsPage ? new URLSearchParams(search).get('category') || '' : '';
  const isAllCategoriesProductsPage = isProductsPage && !selectedCategoryParam;
  const activeCategory = selectedCategoryParam
    ? categories.find((c) => c.slug === selectedCategoryParam || c._id === selectedCategoryParam) || null
    : null;
  const activeCategoryImage = activeCategory?.image?.url || '';

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="relative flex-1 overflow-x-clip">
        <ProductsSideBackdrops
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
        <div className="relative z-10">
          <Outlet />
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <FloatingChatWidget />
    </div>
  );
};
