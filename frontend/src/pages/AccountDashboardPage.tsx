import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User as UserIcon,
  Package,
  MapPin,
  Plus,
  Trash2,
  Edit3,
  Star,
  Lock,
  ChevronRight,
  X,
  Truck,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Address, Order } from '../types';
import {
  BANGLADESH_DISTRICTS,
  extractErrorMessage,
  formatBDT,
  formatDate,
  formatDateTime,
  formatPaymentMethod,
  getOrderStatusClass,
  getPaymentStatusClass,
} from '../utils/format';
import { EmptyState } from '../components/ui/EmptyState';
import { PasswordInput } from '../components/ui/PasswordInput';

type AccountTab = 'orders' | 'profile' | 'addresses';

export const AccountDashboardPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState<AccountTab>('orders');

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Profile
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  // Addresses
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [editingAddress, setEditingAddress] = useState<Partial<Address> | null>(null);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
  }, [user]);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const { data } = await api.get('/orders/my');
      setOrders(data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const loadAddresses = useCallback(async () => {
    try {
      const { data } = await api.get('/account/addresses');
      setAddresses(data.addresses || []);
    } catch {
      setAddresses([]);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    loadAddresses();
  }, [loadOrders, loadAddresses]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch('/account/profile', { name, phone });
      await refreshUser();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await api.patch('/account/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingPass(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAddress) return;
    setSavingAddress(true);
    try {
      if (editingAddress._id) {
        await api.patch(`/account/addresses/${editingAddress._id}`, editingAddress);
        toast.success('Address updated.');
      } else {
        await api.post('/account/addresses', editingAddress);
        toast.success('Delivery address saved.');
      }
      setEditingAddress(null);
      await loadAddresses();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api.delete(`/account/addresses/${id}`);
      toast.info('Delivery address removed.');
      await loadAddresses();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await api.patch(`/account/addresses/${id}/default`);
      toast.success('Default address updated.');
      await loadAddresses();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="border-b border-brand-slate-light pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Customer Account</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-brand-slate">{user?.email}</p>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-12">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3">
          <nav className="card-surface flex gap-1 overflow-x-auto p-2 lg:flex-col">
            {[
              { id: 'orders' as AccountTab, label: 'My Orders', icon: Package },
              { id: 'profile' as AccountTab, label: 'Profile & Security', icon: UserIcon },
              { id: 'addresses' as AccountTab, label: 'Delivery Addresses', icon: MapPin },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  tab === id
                    ? 'bg-brand-primary text-white'
                    : 'text-brand-charcoal hover:bg-brand-primary-tint hover:text-brand-primary'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Tab Content */}
        <div className="lg:col-span-9">
          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-brand-charcoal">Order History</h2>
                <Link to="/products" className="text-xs font-semibold text-brand-primary hover:underline">
                  Shop Equipment &rarr;
                </Link>
              </div>

              {ordersLoading ? (
                <div className="h-40 animate-pulse rounded-lg bg-slate-200/70" />
              ) : orders.length === 0 ? (
                <EmptyState
                  icon={<Package className="h-6 w-6" />}
                  title="No orders placed yet"
                  description="When you place an order, you can track its payment verification and delivery progress here."
                  action={
                    <Link to="/products" className="btn-primary">
                      Browse Catalogue
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div key={order._id} className="card-surface p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-slate-light/60 pb-3.5">
                        <div>
                          <p className="font-mono text-sm font-bold text-brand-charcoal">{order.orderNumber}</p>
                          <p className="text-xs text-brand-slate">Placed on {formatDate(order.createdAt)}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded border px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusClass(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                          <span
                            className={`rounded border px-2.5 py-0.5 text-xs font-semibold ${getPaymentStatusClass(
                              order.paymentStatus
                            )}`}
                          >
                            Payment: {order.paymentStatus}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-4 text-sm">
                        <div className="text-xs text-brand-slate">
                          <p>
                            {order.items.length} product(s) &bull; {formatPaymentMethod(order.paymentMethod)}
                          </p>
                          <p className="mt-0.5">
                            Deliver to: {order.shippingAddress.cityArea}, {order.shippingAddress.district}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-heading text-lg font-bold text-brand-primary tabular-nums">
                            {formatBDT(order.total)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveOrder(order)}
                            className="btn-secondary px-3 py-1.5 text-xs"
                          >
                            Order Details <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {tab === 'profile' && (
            <div className="grid gap-6 md:grid-cols-2">
              <form onSubmit={handleSaveProfile} className="card-surface space-y-4 p-6">
                <h2 className="font-heading text-lg font-bold text-brand-charcoal">Personal Information</h2>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">Full Name</label>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">Email Address</label>
                  <input type="email" disabled value={user?.email || ''} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                    Bangladesh Phone Number
                  </label>
                  <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
                </div>
                <button type="submit" disabled={savingProfile} className="btn-primary">
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>

              <form onSubmit={handleChangePassword} className="card-surface space-y-4 p-6">
                <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-brand-charcoal">
                  <Lock className="h-4 w-4 text-brand-primary" /> Change Password
                </h2>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">Current Password</label>
                  <PasswordInput
                    required
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">New Password</label>
                  <PasswordInput
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                  />
                </div>
                <button type="submit" disabled={savingPass} className="btn-secondary">
                  {savingPass ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}

          {/* ADDRESSES TAB */}
          {tab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-brand-charcoal">Saved Delivery Addresses</h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingAddress({
                      label: 'Clinic / Office',
                      recipientName: user?.name || '',
                      phone: user?.phone || '',
                      fullAddress: '',
                      district: 'Chattogram',
                      cityArea: '',
                      postalCode: '',
                      deliveryInstructions: '',
                      isDefault: addresses.length === 0,
                    })
                  }
                  className="btn-primary text-xs"
                >
                  <Plus className="h-4 w-4" /> Add New Address
                </button>
              </div>

              {editingAddress && (
                <form onSubmit={handleSaveAddress} className="card-surface space-y-4 border-brand-primary/30 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-base font-bold text-brand-charcoal">
                      {editingAddress._id ? 'Edit Delivery Address' : 'New Delivery Address'}
                    </h3>
                    <button type="button" onClick={() => setEditingAddress(null)}>
                      <X className="h-4 w-4 text-brand-slate" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Address Label</label>
                      <input
                        type="text"
                        required
                        value={editingAddress.label || ''}
                        onChange={(e) => setEditingAddress({ ...editingAddress, label: e.target.value })}
                        placeholder="e.g., Hospital, Lab, Home"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Recipient Name *</label>
                      <input
                        type="text"
                        required
                        value={editingAddress.recipientName || ''}
                        onChange={(e) => setEditingAddress({ ...editingAddress, recipientName: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={editingAddress.phone || ''}
                        onChange={(e) => setEditingAddress({ ...editingAddress, phone: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">District *</label>
                      <select
                        value={editingAddress.district || 'Chattogram'}
                        onChange={(e) => setEditingAddress({ ...editingAddress, district: e.target.value })}
                        className="input-field"
                      >
                        {BANGLADESH_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">City / Area *</label>
                      <input
                        type="text"
                        required
                        value={editingAddress.cityArea || ''}
                        onChange={(e) => setEditingAddress({ ...editingAddress, cityArea: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Postal Code</label>
                      <input
                        type="text"
                        value={editingAddress.postalCode || ''}
                        onChange={(e) => setEditingAddress({ ...editingAddress, postalCode: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold">Full Street Address *</label>
                      <input
                        type="text"
                        required
                        value={editingAddress.fullAddress || ''}
                        onChange={(e) => setEditingAddress({ ...editingAddress, fullAddress: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="flex items-center gap-2 text-xs font-medium text-brand-charcoal">
                        <input
                          type="checkbox"
                          checked={Boolean(editingAddress.isDefault)}
                          onChange={(e) => setEditingAddress({ ...editingAddress, isDefault: e.target.checked })}
                          className="h-4 w-4 accent-brand-primary"
                        />
                        Set as default delivery address
                      </label>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={savingAddress} className="btn-primary text-xs">
                      {savingAddress ? 'Saving...' : 'Save Address'}
                    </button>
                    <button type="button" onClick={() => setEditingAddress(null)} className="btn-secondary text-xs">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <EmptyState
                  icon={<MapPin className="h-6 w-6" />}
                  title="No saved delivery addresses"
                  description="Save your clinic, laboratory, or office address for faster checkout."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <div key={addr._id} className="card-surface flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-sm font-bold text-brand-charcoal">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-1 rounded bg-brand-gold-tint px-2 py-0.5 text-[11px] font-semibold text-brand-gold-dark">
                              <Star className="h-3 w-3" /> Default
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-sm font-medium text-brand-body">{addr.recipientName}</p>
                        <p className="mt-1 text-xs leading-relaxed text-brand-slate">
                          {addr.fullAddress}, {addr.cityArea}, {addr.district}
                          {addr.postalCode ? ` - ${addr.postalCode}` : ''}
                        </p>
                        <p className="mt-1 text-xs text-brand-slate">{addr.phone}</p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-brand-slate-light/70 pt-3 text-xs">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(addr._id)}
                            className="font-semibold text-brand-primary hover:underline"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingAddress(addr)}
                          className="inline-flex items-center gap-1 text-brand-slate hover:text-brand-charcoal"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="ml-auto inline-flex items-center gap-1 text-red-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-brand-slate-light pb-4">
              <div>
                <p className="font-mono text-base font-bold text-brand-charcoal">{activeOrder.orderNumber}</p>
                <p className="text-xs text-brand-slate">Placed {formatDateTime(activeOrder.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="rounded-md p-1 text-brand-slate hover:bg-brand-surface"
                aria-label="Close order details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`rounded border px-2.5 py-1 text-xs font-semibold ${getOrderStatusClass(activeOrder.orderStatus)}`}>
                Order: {activeOrder.orderStatus}
              </span>
              <span className={`rounded border px-2.5 py-1 text-xs font-semibold ${getPaymentStatusClass(activeOrder.paymentStatus)}`}>
                Payment: {activeOrder.paymentStatus}
              </span>
              <span className="rounded border border-brand-slate-light bg-brand-surface px-2.5 py-1 text-xs font-medium text-brand-body">
                {formatPaymentMethod(activeOrder.paymentMethod)}
              </span>
            </div>

            {activeOrder.deliveryInfo && (activeOrder.deliveryInfo.courierName || activeOrder.deliveryInfo.trackingNumber) && (
              <div className="mt-4 flex items-start gap-2.5 rounded-md border border-brand-primary/25 bg-brand-primary-tint/50 p-3.5 text-xs">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                <div>
                  <p className="font-semibold text-brand-charcoal">Delivery Tracking</p>
                  {activeOrder.deliveryInfo.courierName && <p>Courier: {activeOrder.deliveryInfo.courierName}</p>}
                  {activeOrder.deliveryInfo.trackingNumber && (
                    <p>
                      Tracking No: <span className="font-mono font-bold">{activeOrder.deliveryInfo.trackingNumber}</span>
                    </p>
                  )}
                  {activeOrder.deliveryInfo.notes && <p className="mt-0.5 text-brand-slate">{activeOrder.deliveryInfo.notes}</p>}
                </div>
              </div>
            )}

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Items</h3>
              <ul className="mt-2 divide-y divide-brand-slate-light/60 text-sm">
                {activeOrder.items.map((item, idx) => (
                  <li key={idx} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium text-brand-charcoal">{item.name}</p>
                      <p className="text-xs text-brand-slate">
                        SKU: {item.sku} &bull; {item.quantity} &times; {formatBDT(item.unitPrice)}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums">{formatBDT(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-1 border-t border-brand-slate-light pt-3 text-sm tabular-nums">
                <div className="flex justify-between text-brand-slate">
                  <span>Subtotal</span>
                  <span>{formatBDT(activeOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-brand-slate">
                  <span>Delivery</span>
                  <span>{formatBDT(activeOrder.deliveryCharge)}</span>
                </div>
                <div className="flex justify-between font-heading text-base font-bold text-brand-primary">
                  <span>Total</span>
                  <span>{formatBDT(activeOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-md border border-brand-slate-light bg-brand-surface p-4 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-brand-slate">Shipping Address</h3>
              <p className="mt-1 font-semibold text-brand-charcoal">{activeOrder.shippingAddress.customerName}</p>
              <p className="mt-0.5 text-brand-body">
                {activeOrder.shippingAddress.fullAddress}, {activeOrder.shippingAddress.cityArea},{' '}
                {activeOrder.shippingAddress.district}
              </p>
              <p className="mt-0.5 text-brand-slate">
                {activeOrder.shippingAddress.phone} &bull; {activeOrder.shippingAddress.email}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
