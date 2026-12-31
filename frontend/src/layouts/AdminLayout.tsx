import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  Tag,
  ShoppingBag,
  Users,
  Settings,
  HelpCircle,
  ClipboardList,
  Building2,
  Newspaper,
  MessageSquare,
  BellRing,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders & Payments', icon: ShoppingBag },
  { to: '/admin/stock-requests', label: 'Stock Requests', icon: BellRing },
  { to: '/admin/chats', label: 'Live Chat', icon: MessageSquare },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Layers },
  { to: '/admin/brands', label: 'Brands', icon: Tag },
  { to: '/admin/customers', label: 'Users & Customers', icon: Users },
  { to: '/admin/settings', label: 'Settings & CMS', icon: Settings },
  { to: '/admin/clients', label: 'Our Clients', icon: Building2 },
  { to: '/admin/media', label: 'Media & Newsletter', icon: Newspaper },
  { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { to: '/admin/logs', label: 'Activity Logs', icon: ClipboardList },
];

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatBadge, setChatBadge] = useState(0);
  const [stockReqBadge, setStockReqBadge] = useState(0);

  useEffect(() => {
    let active = true;
    const pollBadges = async () => {
      try {
        const [chatRes, stockRes] = await Promise.all([
          api.get('/admin/chats', { params: { status: 'active' } }).catch(() => null),
          api.get('/admin/stock-requests', { params: { status: 'pending' } }).catch(() => null),
        ]);
        if (!active) return;
        if (chatRes?.data) {
          setChatBadge(Number(chatRes.data.totalUnread || chatRes.data.activeCount || 0));
        }
        if (stockRes?.data) {
          setStockReqBadge(Number(stockRes.data.pendingCount || 0));
        }
      } catch {
        // ignore polling error
      }
    };
    pollBadges();
    const interval = window.setInterval(pollBadges, 12000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-brand-primary-deep text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <Link to="/admin" className="rounded bg-white px-2.5 py-1 shadow-sm">
          <BrandLogo heightClass="h-11" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded p-1 text-white/70 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{label}</span>
            {to === '/admin/chats' && chatBadge > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-gold px-1.5 text-[10px] font-bold text-white">
                {chatBadge}
              </span>
            )}
            {to === '/admin/stock-requests' && stockReqBadge > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-gold px-1.5 text-[10px] font-bold text-white">
                {stockReqBadge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-md border border-white/20 px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-white/10 px-3 py-2 text-xs font-medium text-white/90 hover:bg-red-600"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-brand-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-brand-charcoal/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 max-w-[85vw]">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-brand-slate-light bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-brand-slate-light p-2 text-brand-charcoal lg:hidden"
              aria-label="Open admin navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="font-heading text-sm font-bold text-brand-charcoal sm:text-base">
                Administration Dashboard
              </p>
              <p className="text-[11px] text-brand-slate">Taj Scientific &amp; Surgical Pvt. Ltd.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-right">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-brand-charcoal">{user?.name}</p>
              <p className="text-[11px] text-brand-slate">{user?.email}</p>
            </div>
            <span className="rounded bg-brand-gold-tint px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-gold-dark">
              Admin
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
