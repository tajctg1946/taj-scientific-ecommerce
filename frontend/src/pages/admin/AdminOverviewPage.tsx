import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Users,
  Package,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';
import type { Order, Product } from '../../types';
import {
  formatBDT,
  formatDate,
  formatPaymentMethod,
  getOrderStatusClass,
  getPaymentStatusClass,
} from '../../utils/format';

interface OverviewData {
  totalSales: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  awaitingVerificationCount: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
  lowStockProducts: Product[];
  recentOrders: Order[];
  orderStatusBreakdown: Record<string, number>;
  paymentMethodBreakdown: Array<{ _id: string; count: number; amount: number }>;
  monthlyRevenue: Array<{ label: string; revenue: number; orders: number }>;
}

export const AdminOverviewPage: React.FC = () => {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await api.get('/admin/overview');
        if (active) setData(res.data?.overview || null);
      } catch {
        if (active) setData(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 rounded-lg bg-slate-200/80" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-red-600">Unable to load dashboard analytics.</p>;
  }

  const maxRevenue = Math.max(1, ...data.monthlyRevenue.map((m) => m.revenue));

  const kpis = [
    { label: 'Total Sales (BDT)', value: formatBDT(data.totalSales), icon: TrendingUp, accent: 'bg-brand-primary-tint text-brand-primary' },
    { label: 'Total Orders', value: String(data.totalOrders), icon: ShoppingBag, accent: 'bg-sky-50 text-sky-700' },
    { label: 'Active / Pending Orders', value: String(data.pendingOrders), icon: Clock, accent: 'bg-amber-50 text-amber-700' },
    { label: 'Completed (Delivered)', value: String(data.completedOrders), icon: CheckCircle2, accent: 'bg-emerald-50 text-emerald-700' },
    { label: 'Payments Awaiting Review', value: String(data.awaitingVerificationCount), icon: ShieldAlert, accent: 'bg-brand-gold-tint text-brand-gold-dark' },
    { label: 'Registered Customers', value: String(data.totalCustomers), icon: Users, accent: 'bg-indigo-50 text-indigo-700' },
    { label: 'Total Products', value: String(data.totalProducts), icon: Package, accent: 'bg-brand-primary-tint text-brand-primary' },
    { label: 'Low-Stock Alerts', value: String(data.lowStockCount), icon: AlertTriangle, accent: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Executive Overview</h1>
        <p className="mt-1 text-sm text-brand-slate">
          Live operational metrics computed directly from MongoDB orders, customers, and inventory records.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="card-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-slate">{label}</span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-md ${accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-heading text-2xl font-extrabold text-brand-charcoal tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monthly Revenue Bar Chart */}
        <div className="card-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">Monthly Revenue (BDT)</h2>
              <p className="text-xs text-brand-slate">Non-cancelled orders over recent months</p>
            </div>
          </div>

          {data.monthlyRevenue.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-brand-slate">
              No sales data recorded yet.
            </div>
          ) : (
            <div className="mt-6 flex h-56 items-end gap-4 border-b border-brand-slate-light pb-2">
              {data.monthlyRevenue.map((item) => {
                const heightPct = Math.max(8, Math.round((item.revenue / maxRevenue) * 100));
                return (
                  <div key={item.label} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-brand-charcoal tabular-nums">
                      {formatBDT(item.revenue)}
                    </span>
                    <div className="flex w-full items-end justify-center h-40">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[52px] rounded-t-md bg-brand-primary transition-all hover:bg-brand-primary-dark"
                        title={`${item.label}: ${formatBDT(item.revenue)} (${item.orders} orders)`}
                      />
                    </div>
                    <span className="text-[11px] text-brand-slate">{item.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Status & Payment Method Breakdown */}
        <div className="card-surface space-y-6 p-6 lg:col-span-5">
          <div>
            <h2 className="font-heading text-base font-bold text-brand-charcoal">Order Status Breakdown</h2>
            <div className="mt-3 space-y-2.5">
              {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => {
                const count = data.orderStatusBreakdown[status] || 0;
                const pct = data.totalOrders > 0 ? Math.round((count / data.totalOrders) * 100) : 0;
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-brand-body">{status}</span>
                      <span className="font-semibold text-brand-charcoal tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-brand-surface">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full ${status === 'Cancelled' ? 'bg-red-500' : status === 'Delivered' ? 'bg-emerald-600' : 'bg-brand-primary'}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-brand-slate-light/70 pt-4">
            <h3 className="font-heading text-sm font-bold text-brand-charcoal">Payment Method Share</h3>
            {data.paymentMethodBreakdown.length === 0 ? (
              <p className="mt-2 text-xs text-brand-slate">No orders yet.</p>
            ) : (
              <ul className="mt-2.5 space-y-2 text-xs">
                {data.paymentMethodBreakdown.map((pm) => (
                  <li key={pm._id} className="flex items-center justify-between">
                    <span className="text-brand-body">{formatPaymentMethod(pm._id)}</span>
                    <span className="font-semibold text-brand-charcoal tabular-nums">
                      {pm.count} order(s) &bull; {formatBDT(pm.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Tables Row: Recent Orders & Low-Stock Products */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-brand-slate-light px-5 py-4">
            <h2 className="font-heading text-base font-bold text-brand-charcoal">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="p-6 text-center text-sm text-brand-slate">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-slate-light/60">
                  {data.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-brand-surface/50">
                      <td className="px-4 py-3">
                        <p className="font-mono font-bold text-brand-charcoal">{order.orderNumber}</p>
                        <p className="text-[11px] text-brand-slate">{formatDate(order.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-brand-charcoal">{order.shippingAddress.customerName}</p>
                        <p className="text-[11px] text-brand-slate">{formatPaymentMethod(order.paymentMethod)}</p>
                      </td>
                      <td className="px-4 py-3 font-bold text-brand-primary tabular-nums">{formatBDT(order.total)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${getPaymentStatusClass(order.paymentStatus)}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${getOrderStatusClass(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-surface overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-brand-slate-light px-5 py-4">
            <h2 className="font-heading text-base font-bold text-brand-charcoal">Low-Stock Products</h2>
            <Link to="/admin/products" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline">
              Inventory <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.lowStockProducts.length === 0 ? (
            <p className="p-6 text-center text-sm text-brand-slate">All inventory items are adequately stocked.</p>
          ) : (
            <ul className="divide-y divide-brand-slate-light/60 text-xs">
              {data.lowStockProducts.map((prod) => (
                <li key={prod._id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-brand-charcoal">{prod.name}</p>
                    <p className="font-mono text-[11px] text-brand-slate">SKU: {prod.sku}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 font-bold tabular-nums ${
                      prod.stock === 0
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {prod.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
