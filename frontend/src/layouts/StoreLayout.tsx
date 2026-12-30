import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { CartDrawer } from '../components/layout/CartDrawer';
import { PageSideMedicalMargins } from '../components/layout/StaticMedicalDecorations';

export const StoreLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-brand-surface">
      <Header />
      <main className="relative flex-1 overflow-x-clip">
        <PageSideMedicalMargins />
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
};
