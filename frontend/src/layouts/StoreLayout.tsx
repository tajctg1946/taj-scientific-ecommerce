import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { CartDrawer } from '../components/layout/CartDrawer';
import { FloatingChatWidget } from '../components/chat/FloatingChatWidget';
import { PageSideCashMemoWatermarks } from '../components/layout/CashMemoWatermark';

export const StoreLayout: React.FC = () => {
  const { pathname, search } = useLocation();
  const isAllCategoriesProductsPage =
    pathname === '/products' && !new URLSearchParams(search).get('category');

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="relative flex-1 overflow-x-clip">
        {isAllCategoriesProductsPage && <PageSideCashMemoWatermarks />}
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingChatWidget />
    </div>
  );
};
