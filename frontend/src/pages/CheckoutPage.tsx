import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark,
  Smartphone,
  Banknote,
  Upload,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ShieldCheck,
  Loader2,
  Package,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';
import { useToast } from '../context/ToastContext';
import type { Address, Order } from '../types';
import {
  BANGLADESH_DISTRICTS,
  extractErrorMessage,
  formatBDT,
  formatPaymentMethod,
  getOrderStatusClass,
  getPaymentStatusClass,
} from '../utils/format';

type PaymentMethod = 'bank_transfer' | 'bkash' | 'cash_on_delivery';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const { settings } = useSite();
  const toast = useToast();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [idempotencyKey] = useState(() => `ord_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [fullAddress, setFullAddress] = useState('');
  const [district, setDistrict] = useState('Chattogram');
  const [cityArea, setCityArea] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');

  const activeAreas = useMemo(
    () => (settings.deliverySettings?.deliveryAreas || []).filter((a) => a.isActive),
    [settings.deliverySettings]
  );
  const [deliveryAreaName, setDeliveryAreaName] = useState('');

  const availableMethods = useMemo(() => {
    const ps = settings.paymentSettings;
    const list: PaymentMethod[] = [];
    if (ps.bankTransfer?.enabled) list.push('bank_transfer');
    if (ps.bkash?.enabled) list.push('bkash');
    if (ps.cashOnDelivery?.enabled) list.push('cash_on_delivery');
    return list;
  }, [settings.paymentSettings]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_on_delivery');

  // Bank transfer & bKash payment fields
  const [transactionReference, setTransactionReference] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paidAmount, setPaidAmount] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [senderNotes, setSenderNotes] = useState('');
  const [receipt, setReceipt] = useState<{ url: string; publicId?: string } | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.includes(paymentMethod)) {
      setPaymentMethod(availableMethods[0]);
    }
  }, [availableMethods, paymentMethod]);

  useEffect(() => {
    if (activeAreas.length > 0 && !deliveryAreaName) {
      setDeliveryAreaName(activeAreas[0].name);
    }
  }, [activeAreas, deliveryAreaName]);

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        const { data } = await api.get('/account/addresses');
        const list: Address[] = data.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(def._id);
          setCustomerName(def.recipientName);
          setPhone(def.phone);
          setFullAddress(def.fullAddress);
          setDistrict(def.district);
          setCityArea(def.cityArea);
          setPostalCode(def.postalCode || '');
          setDeliveryInstructions(def.deliveryInstructions || '');
        }
      } catch {
        // ignore
      }
    };
    loadAddresses();
  }, []);

  const deliveryCharge = useMemo(() => {
    const ds = settings.deliverySettings;
    if (ds.freeDeliveryThreshold > 0 && cart.subtotal >= ds.freeDeliveryThreshold) {
      return 0;
    }
    const matched = activeAreas.find((a) => a.name === deliveryAreaName);
    if (matched) return Number(matched.charge || 0);
    return Number(ds.defaultCharge || 0);
  }, [settings.deliverySettings, activeAreas, deliveryAreaName, cart.subtotal]);

  const grandTotal = cart.subtotal + deliveryCharge;

  useEffect(() => {
    if (!paidAmount && grandTotal > 0) {
      setPaidAmount(String(grandTotal));
    }
  }, [grandTotal, paidAmount]);

  const handleSelectSavedAddress = (addr: Address) => {
    setSelectedAddressId(addr._id);
    setCustomerName(addr.recipientName);
    setPhone(addr.phone);
    setFullAddress(addr.fullAddress);
    setDistrict(addr.district);
    setCityArea(addr.cityArea);
    setPostalCode(addr.postalCode || '');
    setDeliveryInstructions(addr.deliveryInstructions || '');
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingReceipt(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('receipt', file);
      const { data } = await api.post('/orders/upload-receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setReceipt(data.receipt);
      toast.success('Payment receipt uploaded.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Receipt upload failed.'));
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (cart.items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        idempotencyKey,
        shippingAddress: {
          customerName,
          phone,
          email,
          fullAddress,
          district,
          cityArea,
          postalCode,
          deliveryInstructions,
          deliveryAreaName,
        },
        paymentMethod,
        paymentDetails:
          paymentMethod === 'bank_transfer'
            ? {
                transactionReference,
                paymentDate,
                paidAmount: Number(paidAmount || grandTotal),
                senderNotes,
                receipt: receipt || undefined,
              }
            : paymentMethod === 'bkash'
            ? {
                senderNumber,
                transactionId,
                paymentDate,
                paidAmount: Number(paidAmount || grandTotal),
                receipt: receipt || undefined,
              }
            : {},
      };

      const { data } = await api.post('/orders', payload);
      setPlacedOrder(data.order);
      toast.success(`Order ${data.order.orderNumber} placed successfully.`);
      await refreshCart();

      if (data.bkashURL) {
        window.location.href = data.bkashURL;
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not complete checkout. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container-page max-w-3xl py-12">
        <div className="card-surface p-7 sm:p-9">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-gold">Order Recorded</p>
              <h1 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal">
                Thank you for your order!
              </h1>
              <p className="mt-1 text-sm text-brand-slate">
                Order Number: <strong className="font-mono text-brand-charcoal">{placedOrder.orderNumber}</strong>
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 rounded-md border border-brand-slate-light bg-brand-surface p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-brand-slate">Payment Method</p>
              <p className="mt-0.5 font-semibold text-brand-charcoal">
                {formatPaymentMethod(placedOrder.paymentMethod)}
              </p>
            </div>
            <div>
              <p className="text-xs text-brand-slate">Payment Status</p>
              <span
                className={`mt-1 inline-block rounded border px-2 py-0.5 text-xs font-semibold ${getPaymentStatusClass(
                  placedOrder.paymentStatus
                )}`}
              >
                {placedOrder.paymentStatus}
              </span>
            </div>
            <div>
              <p className="text-xs text-brand-slate">Order Status</p>
              <span
                className={`mt-1 inline-block rounded border px-2 py-0.5 text-xs font-semibold ${getOrderStatusClass(
                  placedOrder.orderStatus
                )}`}
              >
                {placedOrder.orderStatus}
              </span>
            </div>
          </div>

          {placedOrder.paymentStatus === 'Awaiting Verification' && (
            <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              Your submitted payment details have been received and marked as <strong>Awaiting Verification</strong>.
              Our accounts team will manually verify your payment and update your order status in your Customer Dashboard.
            </div>
          )}

          <div className="mt-6 border-t border-brand-slate-light/70 pt-5">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-brand-slate">
              Ordered Items
            </h2>
            <ul className="mt-3 divide-y divide-brand-slate-light/60 text-sm">
              {placedOrder.items.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-brand-charcoal">{item.name}</p>
                    <p className="text-xs text-brand-slate">
                      Qty {item.quantity} &times; {formatBDT(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">{formatBDT(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-brand-slate-light/70 pt-3 text-sm tabular-nums">
              <div className="flex justify-between text-brand-slate">
                <span>Subtotal</span>
                <span>{formatBDT(placedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-brand-slate">
                <span>Delivery Charge</span>
                <span>{formatBDT(placedOrder.deliveryCharge)}</span>
              </div>
              <div className="flex justify-between pt-1 font-heading text-base font-bold text-brand-primary">
                <span>Total (BDT)</span>
                <span>{formatBDT(placedOrder.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/account" className="btn-primary">
              View Order in My Account
            </Link>
            <Link to="/products" className="btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container-page max-w-2xl py-14 text-center">
        <div className="card-surface p-10">
          <Package className="mx-auto h-10 w-10 text-brand-primary" />
          <h1 className="mt-3 font-heading text-xl font-bold text-brand-charcoal">Your cart is empty</h1>
          <p className="mt-1 text-sm text-brand-slate">Add medical or scientific equipment before checking out.</p>
          <Link to="/products" className="btn-primary mt-5">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const bank = settings.paymentSettings.bankTransfer;
  const bkash = settings.paymentSettings.bkash;
  const cod = settings.paymentSettings.cashOnDelivery;

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="border-b border-brand-slate-light pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Secure Checkout</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
          Complete Your Order
        </h1>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="mt-7 grid gap-8 lg:grid-cols-12">
        {/* Left: Delivery Details + Payment Method */}
        <div className="space-y-6 lg:col-span-8">
          {/* Saved Addresses */}
          {addresses.length > 0 && (
            <div className="card-surface p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-heading text-base font-bold text-brand-charcoal">
                <MapPin className="h-4 w-4 text-brand-primary" /> Saved Delivery Addresses
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className={`rounded-md border p-3.5 text-left text-xs transition-all ${
                      selectedAddressId === addr._id
                        ? 'border-brand-primary bg-brand-primary-tint/50 ring-1 ring-brand-primary'
                        : 'border-brand-slate-light hover:border-brand-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-charcoal">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="rounded bg-brand-gold-tint px-1.5 py-0.5 text-[10px] font-semibold text-brand-gold-dark">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-medium text-brand-body">{addr.recipientName}</p>
                    <p className="mt-0.5 text-brand-slate">
                      {addr.fullAddress}, {addr.cityArea}, {addr.district}
                    </p>
                    <p className="mt-0.5 text-brand-slate">{addr.phone}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer & Shipping Details */}
          <div className="card-surface p-5 sm:p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">1. Delivery Information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Customer / Recipient Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Phone Number (Bangladesh) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+88017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Full Delivery Address (House, Road, Institution/Hospital Name) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="House / Building, Road, Ward or Institution name"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">District *</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="input-field"
                  required
                >
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">City / Thana / Area *</label>
                <input
                  type="text"
                  required
                  value={cityArea}
                  onChange={(e) => setCityArea(e.target.value)}
                  placeholder="e.g., Agrabad, Dhanmondi, Panchlaish"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Postal Code (Optional)
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="e.g., 4100"
                  className="input-field"
                />
              </div>

              {activeAreas.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                    Delivery Zone / Rate *
                  </label>
                  <select
                    value={deliveryAreaName}
                    onChange={(e) => setDeliveryAreaName(e.target.value)}
                    className="input-field"
                  >
                    {activeAreas.map((area) => (
                      <option key={area.name} value={area.name}>
                        {area.name} ({formatBDT(area.charge)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                  Delivery Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Gate instructions, receiving department, or preferred contact window"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="card-surface p-5 sm:p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">2. Payment Method</h2>
            <p className="mt-1 text-xs text-brand-slate">
              Select one of our active payment methods. All transactions are processed in Bangladeshi Taka (BDT).
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {bank.enabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`flex flex-col items-start rounded-md border p-4 text-left transition-all ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-brand-primary bg-brand-primary-tint/60 ring-1 ring-brand-primary'
                      : 'border-brand-slate-light hover:border-brand-primary/40'
                  }`}
                >
                  <Landmark className="h-5 w-5 text-brand-primary" />
                  <span className="mt-2 font-heading text-sm font-bold text-brand-charcoal">Online Bank Transfer</span>
                  <span className="mt-0.5 text-[11px] text-brand-slate">Manual verification</span>
                </button>
              )}

              {bkash.enabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bkash')}
                  className={`flex flex-col items-start rounded-md border p-4 text-left transition-all ${
                    paymentMethod === 'bkash'
                      ? 'border-brand-primary bg-brand-primary-tint/60 ring-1 ring-brand-primary'
                      : 'border-brand-slate-light hover:border-brand-primary/40'
                  }`}
                >
                  <Smartphone className="h-5 w-5 text-brand-primary" />
                  <span className="mt-2 font-heading text-sm font-bold text-brand-charcoal">bKash Payment</span>
                  <span className="mt-0.5 text-[11px] text-brand-slate">
                    {bkash.resolvedMode === 'gateway' ? 'Official Gateway' : 'TrxID verification'}
                  </span>
                </button>
              )}

              {cod.enabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash_on_delivery')}
                  className={`flex flex-col items-start rounded-md border p-4 text-left transition-all ${
                    paymentMethod === 'cash_on_delivery'
                      ? 'border-brand-primary bg-brand-primary-tint/60 ring-1 ring-brand-primary'
                      : 'border-brand-slate-light hover:border-brand-primary/40'
                  }`}
                >
                  <Banknote className="h-5 w-5 text-brand-primary" />
                  <span className="mt-2 font-heading text-sm font-bold text-brand-charcoal">Cash on Delivery</span>
                  <span className="mt-0.5 text-[11px] text-brand-slate">Pay upon receiving</span>
                </button>
              )}
            </div>

            {/* Method-Specific Details */}
            {paymentMethod === 'bank_transfer' && (
              <div className="mt-5 space-y-4 rounded-md border border-brand-primary/25 bg-brand-surface p-5">
                <div>
                  <h3 className="font-heading text-sm font-bold text-brand-primary">Active Corporate Bank Details</h3>
                  {bank.bankName || bank.accountNumber ? (
                    <dl className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
                      {bank.bankName && (
                        <div>
                          <dt className="text-brand-slate">Bank Name</dt>
                          <dd className="font-semibold text-brand-charcoal">{bank.bankName}</dd>
                        </div>
                      )}
                      {bank.accountHolderName && (
                        <div>
                          <dt className="text-brand-slate">Account Holder</dt>
                          <dd className="font-semibold text-brand-charcoal">{bank.accountHolderName}</dd>
                        </div>
                      )}
                      {bank.accountNumber && (
                        <div>
                          <dt className="text-brand-slate">Account Number</dt>
                          <dd className="font-mono font-bold text-brand-charcoal">{bank.accountNumber}</dd>
                        </div>
                      )}
                      {bank.branch && (
                        <div>
                          <dt className="text-brand-slate">Branch</dt>
                          <dd className="font-semibold text-brand-charcoal">{bank.branch}</dd>
                        </div>
                      )}
                      {bank.routingNumber && (
                        <div>
                          <dt className="text-brand-slate">Routing Number</dt>
                          <dd className="font-mono font-semibold text-brand-charcoal">{bank.routingNumber}</dd>
                        </div>
                      )}
                    </dl>
                  ) : (
                    <p className="mt-2 text-xs text-amber-800">
                      Bank account details have not been published yet. Please contact {settings.company.phone} before transferring.
                    </p>
                  )}
                  {bank.instructions && (
                    <p className="mt-3 text-xs leading-relaxed text-brand-body">{bank.instructions}</p>
                  )}
                </div>

                <div className="grid gap-3.5 border-t border-brand-slate-light pt-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-charcoal">
                      Transaction Reference / Slip No. *
                    </label>
                    <input
                      type="text"
                      required
                      value={transactionReference}
                      onChange={(e) => setTransactionReference(e.target.value)}
                      placeholder="e.g., FT26123000123"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-charcoal">Payment Date *</label>
                    <input
                      type="date"
                      required
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-charcoal">
                      Transferred Amount (BDT) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      step="any"
                      required
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      className="input-field tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-charcoal">
                      Payment Receipt / Screenshot
                    </label>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-brand-primary/50 bg-white px-3 py-2 text-xs font-medium text-brand-primary hover:bg-brand-primary-tint/50">
                      {uploadingReceipt ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>{receipt ? 'Replace Receipt Image' : 'Upload Receipt (JPG/PNG)'}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleReceiptUpload} className="hidden" />
                    </label>
                  </div>
                  {receipt?.url && (
                    <div className="sm:col-span-2 flex items-center gap-3 rounded border border-emerald-200 bg-emerald-50 p-2.5">
                      <img src={receipt.url} alt="Payment receipt" className="h-12 w-12 rounded object-cover" />
                      <span className="text-xs font-medium text-emerald-800">Receipt attached successfully.</span>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-brand-charcoal">
                      Additional Payment Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={senderNotes}
                      onChange={(e) => setSenderNotes(e.target.value)}
                      placeholder="Sender bank name or account holder reference"
                      className="input-field"
                    />
                  </div>
                </div>
                <p className="text-[11px] font-medium text-amber-800">
                  Note: Bank transfer orders start with payment status &ldquo;Awaiting Verification&rdquo; until reviewed by an administrator.
                </p>
              </div>
            )}

            {paymentMethod === 'bkash' && (
              <div className="mt-5 space-y-4 rounded-md border border-brand-primary/25 bg-brand-surface p-5">
                <div>
                  <h3 className="font-heading text-sm font-bold text-brand-primary">bKash Payment Instructions</h3>
                  {bkash.merchantNumber ? (
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
                      <div>
                        <span className="text-brand-slate">bKash Number ({bkash.accountType}): </span>
                        <strong className="font-mono text-sm text-brand-charcoal">{bkash.merchantNumber}</strong>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-amber-800">
                      bKash payment number is not yet configured. Contact {settings.company.phone} for confirmation.
                    </p>
                  )}
                  {bkash.instructions && (
                    <p className="mt-2.5 text-xs leading-relaxed text-brand-body">{bkash.instructions}</p>
                  )}
                </div>

                {bkash.resolvedMode !== 'gateway' && (
                  <div className="grid gap-3.5 border-t border-brand-slate-light pt-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-brand-charcoal">
                        Your bKash Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={senderNumber}
                        onChange={(e) => setSenderNumber(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-brand-charcoal">
                        bKash Transaction ID (TrxID) *
                      </label>
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="e.g., BKH9A82C1D"
                        className="input-field font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-brand-charcoal">Paid Amount (BDT)</label>
                      <input
                        type="number"
                        min={1}
                        step="any"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(e.target.value)}
                        className="input-field tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-brand-charcoal">
                        Screenshot (Optional)
                      </label>
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-brand-primary/50 bg-white px-3 py-2 text-xs font-medium text-brand-primary hover:bg-brand-primary-tint/50">
                        {uploadingReceipt ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        <span>{receipt ? 'Replace Screenshot' : 'Attach Screenshot'}</span>
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleReceiptUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                )}

                <p className="text-[11px] font-medium text-amber-800">
                  Note: Payment is recorded as &ldquo;Awaiting Verification&rdquo; until verified by our administration team.
                </p>
              </div>
            )}

            {paymentMethod === 'cash_on_delivery' && (
              <div className="mt-5 rounded-md border border-brand-primary/25 bg-brand-surface p-5 text-xs leading-relaxed text-brand-body">
                <h3 className="font-heading text-sm font-bold text-brand-primary">Cash on Delivery</h3>
                <p className="mt-1.5">
                  {cod.instructions ||
                    'Pay in Bangladeshi Taka (BDT) when your equipment is delivered. Your order will be recorded with payment status "Payment Pending".'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Final Order Summary */}
        <aside className="lg:col-span-4">
          <div className="card-surface sticky top-36 p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">Order Summary</h2>
            <ul className="mt-4 max-h-64 divide-y divide-brand-slate-light/60 overflow-y-auto pr-1 text-xs">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-charcoal">{item.name}</p>
                    <p className="text-brand-slate">
                      {item.quantity} &times; {formatBDT(item.unitPrice)}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-brand-charcoal tabular-nums">
                    {formatBDT(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-brand-slate-light pt-4 text-sm tabular-nums">
              <div className="flex justify-between text-brand-slate">
                <dt>Subtotal</dt>
                <dd className="font-medium text-brand-charcoal">{formatBDT(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-brand-slate">
                <dt>Delivery Charge</dt>
                <dd className="font-medium text-brand-charcoal">
                  {deliveryCharge === 0 ? 'Free' : formatBDT(deliveryCharge)}
                </dd>
              </div>
              {settings.deliverySettings.freeDeliveryThreshold > 0 && deliveryCharge > 0 && (
                <p className="text-[11px] text-brand-primary">
                  Free delivery available on orders above {formatBDT(settings.deliverySettings.freeDeliveryThreshold)}.
                </p>
              )}
              <div className="flex justify-between border-t border-brand-slate-light pt-3 font-heading text-lg font-extrabold text-brand-primary">
                <dt>Total (BDT)</dt>
                <dd>{formatBDT(grandTotal)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting || availableMethods.length === 0}
              className="btn-primary mt-6 w-full py-3"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Confirming Order...</span>
                </>
              ) : (
                `Confirm Order (${formatBDT(grandTotal)})`
              )}
            </button>

            <div className="mt-4 flex items-start gap-2 text-[11px] text-brand-slate">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
              <span>Prices, delivery rates, and available stock are verified on the server upon submission.</span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
};
