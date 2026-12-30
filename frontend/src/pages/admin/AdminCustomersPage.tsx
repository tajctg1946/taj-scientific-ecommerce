import React, { useCallback, useEffect, useState } from 'react';
import { Search, Eye, UserCheck, UserX, Trash2, X, MapPin, ShieldCheck, ShieldAlert } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Address, Order, User } from '../../types';
import {
  extractErrorMessage,
  formatBDT,
  formatDate,
  formatDateTime,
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
  const [customerAddresses, setCustomerAddresses] = useState<Address[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers', {
        params: { q: search || undefined, status: statusFilter || undefined, limit: 100 },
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
    setCustomerOrders([]);
    setCustomerAddresses([]);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/admin/customers/${c._id}`);
      setSelectedCustomer(data.customer);
      setCustomerOrders(data.orders || []);
      setCustomerAddresses(data.addresses || []);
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

  const deleteUser = async (c: User) => {
    const confirmed = window.confirm(
      `Permanently delete user "${c.name}" (${c.email})?\n\nThis removes their account, saved cart, and saved addresses. This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(c._id);
    try {
      const { data } = await api.delete(`/admin/customers/${c._id}`);
      toast.success(data.message || 'User deleted.');
      if (selectedCustomer?._id === c._id) {
        setSelectedCustomer(null);
      }
      await loadCustomers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete user.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Users &amp; Customer Management</h1>
          <p className="mt-1 text-sm text-brand-slate">
            View all registered users, inspect profile details, addresses, and order history, activate/deactivate accounts, or delete users.
          </p>
        </div>
        <span className="rounded-md border border-brand-slate-light bg-white px-3 py-1.5 text-xs font-semibold text-brand-charcoal tabular-nums">
          Total Shown: {customers.length}
        </span>
      </div>

      <div className="card-surface flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user name, email, or phone..."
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
          <div className="p-8 text-center text-sm text-brand-slate">Loading users...</div>
        ) : customers.length === 0 ? (
          <div className="p-10 text-center text-sm text-brand-slate">No registered users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Email OTP</th>
                  <th className="px-4 py-3 font-semibold">Orders / Spent</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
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
                    <td className="px-4 py-3">
                      {c.isEmailVerified ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          <ShieldAlert className="h-3 w-3" /> Unverified
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <p className="font-semibold text-brand-charcoal">{c.orderCount ?? 0} order(s)</p>
                      <p className="text-[11px] font-bold text-brand-primary">{formatBDT(c.totalSpent)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-brand-slate whitespace-nowrap">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openCustomerDetails(c)}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                          title="View user details"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(c)}
                          className={`rounded border px-2.5 py-1.5 text-xs font-semibold ${
                            c.isActive
                              ? 'border-amber-200 text-amber-800 hover:bg-amber-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                          title={c.isActive ? 'Deactivate user' : 'Activate user'}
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
                        <button
                          type="button"
                          disabled={deletingId === c._id}
                          onClick={() => deleteUser(c)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          title="Delete user permanently"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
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

      {/* User Detail Modal */}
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

            {/* Account Metadata */}
            <div className="mt-4 grid gap-3 rounded-md border border-brand-slate-light bg-brand-surface p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-brand-slate">Account Status: </span>
                <strong className={selectedCustomer.isActive ? 'text-emerald-700' : 'text-red-700'}>
                  {selectedCustomer.isActive ? 'Active' : 'Deactivated'}
                </strong>
              </div>
              <div>
                <span className="text-brand-slate">Email Verification: </span>
                <strong className={selectedCustomer.isEmailVerified ? 'text-emerald-700' : 'text-amber-800'}>
                  {selectedCustomer.isEmailVerified ? 'Verified' : 'Unverified'}
                </strong>
              </div>
              <div>
                <span className="text-brand-slate">Registered: </span>
                <strong className="text-brand-charcoal">{formatDateTime(selectedCustomer.createdAt)}</strong>
              </div>
              <div>
                <span className="text-brand-slate">Last Login: </span>
                <strong className="text-brand-charcoal">{formatDateTime(selectedCustomer.lastLoginAt)}</strong>
              </div>
            </div>

            {/* Saved Addresses */}
            {!detailLoading && customerAddresses.length > 0 && (
              <div className="mt-5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-slate">
                  <MapPin className="h-3.5 w-3.5 text-brand-primary" /> Saved Delivery Addresses
                </h3>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {customerAddresses.map((addr) => (
                    <div key={addr._id} className="rounded-md border border-brand-slate-light p-3 text-xs">
                      <p className="font-semibold text-brand-charcoal">
                        {addr.label} {addr.isDefault ? '(Default)' : ''}
                      </p>
                      <p className="mt-0.5 text-brand-body">{addr.recipientName}</p>
                      <p className="mt-0.5 text-brand-slate">
                        {addr.fullAddress}, {addr.cityArea}, {addr.district}
                      </p>
                      <p className="mt-0.5 text-brand-slate">{addr.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Order History */}
            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Order History</h3>
              {detailLoading ? (
                <p className="mt-3 text-sm text-brand-slate">Loading user details...</p>
              ) : customerOrders.length === 0 ? (
                <p className="mt-3 text-sm text-brand-slate">This user has not placed any orders yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-brand-slate-light/60 text-xs">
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

            {/* Quick Actions Footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-brand-slate-light pt-4">
              <button
                type="button"
                onClick={() => toggleStatus(selectedCustomer)}
                className="btn-secondary text-xs"
              >
                {selectedCustomer.isActive ? 'Deactivate Account' : 'Activate Account'}
              </button>
              <button
                type="button"
                disabled={deletingId === selectedCustomer._id}
                onClick={() => deleteUser(selectedCustomer)}
                className="btn-danger text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete User Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
