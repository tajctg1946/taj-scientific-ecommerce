import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  Truck,
  ExternalLink,
  Ban,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Order } from '../../types';
import {
  extractErrorMessage,
  formatBDT,
  formatDate,
  formatDateTime,
  formatPaymentMethod,
  getOrderStatusClass,
  getPaymentStatusClass,
} from '../../utils/format';

export const AdminOrdersPage: React.FC = () => {
  const toast = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [nextOrderStatus, setNextOrderStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [paymentNote, setPaymentNote] = useState('');
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/orders', {
        params: {
          q: search || undefined,
          paymentMethod: paymentMethod || undefined,
          orderStatus: orderStatus || undefined,
          paymentStatus: paymentStatus || undefined,
          limit: 50,
        },
      });
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, paymentMethod, orderStatus, paymentStatus, toast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setNextOrderStatus(order.orderStatus);
    setStatusNote('');
    setPaymentNote(order.payment?.verification?.adminNote || '');
    setCourierName(order.deliveryInfo?.courierName || '');
    setTrackingNumber(order.deliveryInfo?.trackingNumber || '');
    setEstimatedDelivery(order.deliveryInfo?.estimatedDelivery || '');
    setDeliveryNotes(order.deliveryInfo?.notes || '');
    setCancelReason('');
  };

  const handleUpdateOrderStatus = async () => {
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const { data } = await api.patch(`/admin/orders/${selectedOrder._id}/status`, {
        orderStatus: nextOrderStatus,
        note: statusNote,
      });
      setSelectedOrder(data.order);
      setStatusNote('');
      toast.success(`Order status updated to ${nextOrderStatus}.`);
      await loadOrders();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifyPayment = async (decision: 'verified' | 'paid' | 'rejected' | 'refunded') => {
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const { data } = await api.patch(`/admin/orders/${selectedOrder._id}/payment`, {
        decision,
        adminNote: paymentNote,
      });
      setSelectedOrder(data.order);
      setNextOrderStatus(data.order.orderStatus);
      toast.success(`Payment updated to ${data.order.paymentStatus}.`);
      await loadOrders();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveDelivery = async () => {
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const { data } = await api.patch(`/admin/orders/${selectedOrder._id}/delivery`, {
        courierName,
        trackingNumber,
        estimatedDelivery,
        notes: deliveryNotes,
      });
      setSelectedOrder(data.order);
      toast.success('Delivery tracking details saved.');
      await loadOrders();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    if (!window.confirm(`Cancel order ${selectedOrder.orderNumber} and restore inventory stock?`)) return;
    setActionLoading(true);
    try {
      const { data } = await api.post(`/admin/orders/${selectedOrder._id}/cancel`, {
        reason: cancelReason || 'Cancelled by administrator',
      });
      setSelectedOrder(data.order);
      setNextOrderStatus('Cancelled');
      toast.info('Order cancelled and stock restored.');
      await loadOrders();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Order &amp; Payment Management</h1>
        <p className="mt-1 text-sm text-brand-slate">
          Verify Bank Transfers and bKash payments, manage Cash on Delivery settlements, update fulfillment stages, and handle cancellations.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, phone..."
            className="input-field pl-9 py-2"
          />
        </div>
        <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="input-field py-2">
          <option value="">All Payment Methods</option>
          <option value="bank_transfer">Online Bank Transfer</option>
          <option value="bkash">bKash Payment</option>
          <option value="cash_on_delivery">Cash on Delivery</option>
        </select>
        <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className="input-field py-2">
          <option value="">All Payment Statuses</option>
          <option value="Awaiting Verification">Awaiting Verification</option>
          <option value="Payment Pending">Payment Pending</option>
          <option value="Verified">Verified</option>
          <option value="Paid">Paid</option>
          <option value="Rejected">Rejected</option>
          <option value="Refunded">Refunded</option>
        </select>
        <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)} className="input-field py-2">
          <option value="">All Order Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-brand-slate">No orders match your filter criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order #</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Total (BDT)</th>
                  <th className="px-4 py-3 font-semibold">Payment Status</th>
                  <th className="px-4 py-3 font-semibold">Order Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-brand-surface/50">
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-brand-charcoal">{order.orderNumber}</p>
                      <p className="text-[11px] text-brand-slate">{formatDate(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-charcoal">{order.shippingAddress.customerName}</p>
                      <p className="text-[11px] text-brand-slate">{order.shippingAddress.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-brand-body">{formatPaymentMethod(order.paymentMethod)}</td>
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
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openOrderModal(order)}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" /> Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail & Verification Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-brand-slate-light bg-white px-6 py-4">
              <div>
                <h2 className="font-mono text-lg font-bold text-brand-charcoal">{selectedOrder.orderNumber}</h2>
                <p className="text-xs text-brand-slate">Placed {formatDateTime(selectedOrder.createdAt)}</p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-12">
              {/* Left Column: Items & Shipping */}
              <div className="space-y-5 lg:col-span-7">
                <div className="rounded-md border border-brand-slate-light p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-slate">Ordered Equipment</h3>
                  <ul className="mt-3 divide-y divide-brand-slate-light/60 text-xs">
                    {selectedOrder.items.map((item, idx) => (
                      <li key={idx} className="flex items-center justify-between py-2.5">
                        <div>
                          <p className="font-semibold text-brand-charcoal">{item.name}</p>
                          <p className="text-brand-slate">
                            SKU: {item.sku} &bull; Qty {item.quantity} &times; {formatBDT(item.unitPrice)}
                          </p>
                        </div>
                        <span className="font-bold tabular-nums">{formatBDT(item.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 space-y-1 border-t border-brand-slate-light pt-3 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-brand-slate">Subtotal</span>
                      <span>{formatBDT(selectedOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-slate">Delivery</span>
                      <span>{formatBDT(selectedOrder.deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between font-heading text-sm font-bold text-brand-primary">
                      <span>Grand Total (BDT)</span>
                      <span>{formatBDT(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-md border border-brand-slate-light bg-brand-surface p-4 text-xs">
                  <h3 className="font-bold uppercase tracking-wider text-brand-slate">Customer &amp; Delivery Address</h3>
                  <p className="mt-2 font-semibold text-brand-charcoal">{selectedOrder.shippingAddress.customerName}</p>
                  <p className="mt-0.5 text-brand-body">
                    {selectedOrder.shippingAddress.phone} &bull; {selectedOrder.shippingAddress.email}
                  </p>
                  <p className="mt-1 text-brand-body">
                    {selectedOrder.shippingAddress.fullAddress}, {selectedOrder.shippingAddress.cityArea},{' '}
                    {selectedOrder.shippingAddress.district}
                    {selectedOrder.shippingAddress.postalCode ? ` - ${selectedOrder.shippingAddress.postalCode}` : ''}
                  </p>
                  {selectedOrder.shippingAddress.deliveryInstructions && (
                    <p className="mt-1.5 italic text-brand-slate">
                      Note: {selectedOrder.shippingAddress.deliveryInstructions}
                    </p>
                  )}
                </div>

                {/* Delivery Tracking Info */}
                <div className="rounded-md border border-brand-slate-light p-4 space-y-3">
                  <h3 className="flex items-center gap-1.5 font-heading text-sm font-bold text-brand-charcoal">
                    <Truck className="h-4 w-4 text-brand-primary" /> Delivery &amp; Courier Info
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Courier / Transport Name"
                      value={courierName}
                      onChange={(e) => setCourierName(e.target.value)}
                      className="input-field py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Tracking Number"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="input-field py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Estimated Delivery"
                      value={estimatedDelivery}
                      onChange={(e) => setEstimatedDelivery(e.target.value)}
                      className="input-field py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Dispatch Notes"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="input-field py-2 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={handleSaveDelivery}
                    className="btn-secondary py-2 text-xs"
                  >
                    Save Delivery Info
                  </button>
                </div>
              </div>

              {/* Right Column: Payment Verification & Order Controls */}
              <div className="space-y-5 lg:col-span-5">
                {/* Payment Verification Panel */}
                <div className="rounded-md border border-brand-primary/30 bg-brand-primary-tint/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-sm font-bold text-brand-charcoal">Payment Verification</h3>
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${getPaymentStatusClass(selectedOrder.paymentStatus)}`}>
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-brand-primary">
                    Method: {formatPaymentMethod(selectedOrder.paymentMethod)}
                  </p>

                  {selectedOrder.paymentMethod === 'bank_transfer' && selectedOrder.payment?.bankTransfer && (
                    <div className="rounded border border-brand-slate-light bg-white p-3 text-xs space-y-1">
                      <p>
                        <span className="text-brand-slate">Transaction Ref:</span>{' '}
                        <strong className="font-mono">{selectedOrder.payment.bankTransfer.transactionReference || '—'}</strong>
                      </p>
                      <p>
                        <span className="text-brand-slate">Payment Date:</span>{' '}
                        <strong>{selectedOrder.payment.bankTransfer.paymentDate || '—'}</strong>
                      </p>
                      <p>
                        <span className="text-brand-slate">Reported Amount:</span>{' '}
                        <strong>{formatBDT(selectedOrder.payment.bankTransfer.paidAmount)}</strong>
                      </p>
                      {selectedOrder.payment.bankTransfer.senderNotes && (
                        <p className="text-brand-slate">Notes: {selectedOrder.payment.bankTransfer.senderNotes}</p>
                      )}
                      {selectedOrder.payment.bankTransfer.receipt?.url && (
                        <a
                          href={selectedOrder.payment.bankTransfer.receipt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 font-semibold text-brand-primary hover:underline"
                        >
                          View Uploaded Receipt <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )}

                  {selectedOrder.paymentMethod === 'bkash' && selectedOrder.payment?.bkash && (
                    <div className="rounded border border-brand-slate-light bg-white p-3 text-xs space-y-1">
                      <p>
                        <span className="text-brand-slate">Sender Number:</span>{' '}
                        <strong className="font-mono">{selectedOrder.payment.bkash.senderNumber || '—'}</strong>
                      </p>
                      <p>
                        <span className="text-brand-slate">bKash TrxID:</span>{' '}
                        <strong className="font-mono">{selectedOrder.payment.bkash.transactionId || '—'}</strong>
                      </p>
                      <p>
                        <span className="text-brand-slate">Amount:</span>{' '}
                        <strong>{formatBDT(selectedOrder.payment.bkash.paidAmount)}</strong>
                      </p>
                      {selectedOrder.payment.bkash.receipt?.url && (
                        <a
                          href={selectedOrder.payment.bkash.receipt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 font-semibold text-brand-primary hover:underline"
                        >
                          View Screenshot <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )}

                  <input
                    type="text"
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    placeholder="Verification note (optional)"
                    className="input-field py-2 text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleVerifyPayment('verified')}
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verify Payment
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleVerifyPayment('paid')}
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-primary-dark"
                    >
                      Mark Paid
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleVerifyPayment('rejected')}
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject Payment
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleVerifyPayment('refunded')}
                      className="btn-secondary py-2 text-xs"
                    >
                      Mark Refunded
                    </button>
                  </div>
                </div>

                {/* Order Status Control */}
                <div className="rounded-md border border-brand-slate-light p-4 space-y-3">
                  <h3 className="font-heading text-sm font-bold text-brand-charcoal">Update Order Stage</h3>
                  <select
                    value={nextOrderStatus}
                    onChange={(e) => setNextOrderStatus(e.target.value)}
                    className="input-field py-2 text-xs"
                  >
                    {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Status update note..."
                    className="input-field py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={handleUpdateOrderStatus}
                    className="btn-primary w-full py-2 text-xs"
                  >
                    Save Order Status
                  </button>
                </div>

                {/* Cancel & Restock */}
                {selectedOrder.orderStatus !== 'Cancelled' && selectedOrder.orderStatus !== 'Delivered' && (
                  <div className="rounded-md border border-red-200 bg-red-50/60 p-4 space-y-2.5">
                    <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-red-700">
                      Cancel Order &amp; Restore Stock
                    </h3>
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Cancellation reason..."
                      className="input-field py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleCancelOrder}
                      className="btn-danger w-full py-2 text-xs"
                    >
                      <Ban className="h-3.5 w-3.5" /> Cancel Order &amp; Restock
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
