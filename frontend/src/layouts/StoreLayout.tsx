import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { CartDrawer } from '../components/layout/CartDrawer';
import { PageSideMedicalMargins } from '../components/layout/StaticMedicalDecorations';
import { FloatingChatWidget } from '../components/chat/FloatingChatWidget';

export const StoreLayout: React.FC = () => {
  const { pathname } = useLocation();
  const isProductsPage = pathname === '/products';

  return (
    <div className="flex min-h-screen flex-col bg-brand-surface">
      <Header />
      <main className="relative flex-1 overflow-x-clip">
        {isProductsPage && <PageSideMedicalMargins />}
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingChatWidget />
    </div>
  );
};
