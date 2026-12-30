import React, { useCallback, useEffect, useState } from 'react';
import { Search, Eye, UserCheck, UserX, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Order, User } from '../../types';
import {
  extractErrorMessage,
  formatBDT,
  formatDate,
  getOrderStatusClass,
  getPaymentStatusClass,
} from '../../utils/format';

export const AdminCustomersPage: React.FC = () => {
  const toast = useToast();
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers', {
        params: { q: search || undefined, status: statusFilter || undefined, limit: 50 },
      });
      setCustomers(data.customers || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openCustomerDetails = async (c: User) => {
    setSelectedCustomer(c);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/admin/customers/${c._id}`);
      setSelectedCustomer(data.customer);
      setCustomerOrders(data.orders || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const toggleStatus = async (c: User) => {
    try {
      const { data } = await api.patch(`/admin/customers/${c._id}/status`, { isActive: !c.isActive });
      toast.success(data.message);
      await loadCustomers();
      if (selectedCustomer?._id === c._id) {
        setSelectedCustomer(data.customer);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Customer Management</h1>
        <p className="mt-1 text-sm text-brand-slate">
          View registered customers, inspect order history, and activate or deactivate customer accounts.
        </p>
      </div>

      <div className="card-surface flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or phone..."
            className="input-field pl-9 py-2"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto py-2"
        >
          <option value="">All Accounts</option>
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="p-10 text-center text-sm text-brand-slate">No registered customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Orders</th>
                  <th className="px-4 py-3 font-semibold">Total Spent</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-brand-surface/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-charcoal">{c.name}</p>
                      <p className="text-[11px] text-brand-slate">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-brand-body">{c.phone}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{c.orderCount ?? 0}</td>
                    <td className="px-4 py-3 font-bold text-brand-primary tabular-nums">{formatBDT(c.totalSpent)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openCustomerDetails(c)}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" /> History
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(c)}
                          className={`rounded border px-2.5 py-1.5 text-xs font-semibold ${
                            c.isActive
                              ? 'border-red-200 text-red-600 hover:bg-red-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {c.isActive ? (
                            <span className="inline-flex items-center gap-1">
                              <UserX className="h-3.5 w-3.5" /> Deactivate
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <UserCheck className="h-3.5 w-3.5" /> Activate
                            </span>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-brand-slate-light pb-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-brand-charcoal">{selectedCustomer.name}</h2>
                <p className="text-xs text-brand-slate">
                  {selectedCustomer.email} &bull; {selectedCustomer.phone}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedCustomer(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Customer Order History</h3>
              {detailLoading ? (
                <p className="mt-4 text-sm text-brand-slate">Loading order history...</p>
              ) : customerOrders.length === 0 ? (
                <p className="mt-4 text-sm text-brand-slate">This customer has not placed any orders yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-brand-slate-light/60 text-xs">
                  {customerOrders.map((o) => (
                    <li key={o._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <p className="font-mono font-bold text-brand-charcoal">{o.orderNumber}</p>
                        <p className="text-brand-slate">{formatDate(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded border px-2 py-0.5 font-semibold ${getPaymentStatusClass(o.paymentStatus)}`}>
                          {o.paymentStatus}
                        </span>
                        <span className={`rounded border px-2 py-0.5 font-semibold ${getOrderStatusClass(o.orderStatus)}`}>
                          {o.orderStatus}
                        </span>
                        <span className="font-bold text-brand-primary tabular-nums">{formatBDT(o.total)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
