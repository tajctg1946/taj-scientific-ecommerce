import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Link } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { CartProvider } from './context/CartContext';
import { StoreLayout } from './layouts/StoreLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { RequireAdmin, RequireAuth } from './components/layout/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AboutPage } from './pages/AboutPage';
import { MediaNewsletterPage } from './pages/MediaNewsletterPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { LegalPage } from './pages/LegalPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountDashboardPage } from './pages/AccountDashboardPage';

import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminBrandsPage } from './pages/admin/AdminBrandsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminClientsPage } from './pages/admin/AdminClientsPage';
import { AdminMediaNewsletterPage } from './pages/admin/AdminMediaNewsletterPage';
import { AdminFaqsPage } from './pages/admin/AdminFaqsPage';
import { AdminActivityLogsPage } from './pages/admin/AdminActivityLogsPage';
import { AdminChatsPage } from './pages/admin/AdminChatsPage';
import { AdminStockRequestsPage } from './pages/admin/AdminStockRequestsPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const NotFoundPage: React.FC = () => (
  <div className="container-page py-20 text-center">
    <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">404</p>
    <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">Page Not Found</h1>
    <p className="mt-2 text-sm text-brand-slate">The page you are looking for does not exist.</p>
    <Link to="/" className="btn-primary mt-6">
      Return to Home
    </Link>
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SiteProvider>
            <CartProvider>
              <ScrollToTop />
              <Routes>
                {/* Public & Customer Storefront Routes */}
                <Route element={<StoreLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/media" element={<MediaNewsletterPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/privacy-policy" element={<LegalPage mode="privacy" />} />
                  <Route path="/terms" element={<LegalPage mode="terms" />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route
                    path="/checkout"
                    element={
                      <RequireAuth>
                        <CheckoutPage />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/account/*"
                    element={
                      <RequireAuth>
                        <AccountDashboardPage />
                      </RequireAuth>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Separate Protected Administrator Routes */}
                <Route path="/admin/login" element={<LoginPage adminMode />} />
                <Route
                  path="/admin"
                  element={
                    <RequireAdmin>
                      <AdminLayout />
                    </RequireAdmin>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="stock-requests" element={<AdminStockRequestsPage />} />
                  <Route path="chats" element={<AdminChatsPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="brands" element={<AdminBrandsPage />} />
                  <Route path="customers" element={<AdminCustomersPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="clients" element={<AdminClientsPage />} />
                  <Route path="media" element={<AdminMediaNewsletterPage />} />
                  <Route path="faqs" element={<AdminFaqsPage />} />
                  <Route path="logs" element={<AdminActivityLogsPage />} />
                </Route>
              </Routes>
            </CartProvider>
          </SiteProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
