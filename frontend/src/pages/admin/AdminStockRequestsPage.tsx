import React, { useCallback, useEffect, useState } from 'react';
import {
  BellRing,
  Phone,
  Mail,
  Trash2,
  ExternalLink,
  RefreshCw,
  Loader2,
  Package,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { StockRequest } from '../../types';
import { extractErrorMessage, formatDateTime } from '../../utils/format';

function buildWhatsAppFollowUp(req: StockRequest): string {
  const digits = String(req.customerPhone || '').replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `88${digits}` : digits;
  const text = encodeURIComponent(
    `Hello ${req.customerName}, this is Taj Scientific & Surgical Pvt. Ltd. regarding your restock request for "${req.productName}" (SKU: ${req.productSku || 'N/A'}, Qty: ${req.requestedQuantity}).`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

const STATUS_BADGES: Record<StockRequest['status'], string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  contacted: 'bg-sky-50 text-sky-700 border-sky-200',
  fulfilled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export const AdminStockRequestsPage: React.FC = () => {
  const toast = useToast();
  const [requests, setRequests] = useState<StockRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stock-requests', {
        params: statusFilter ? { status: statusFilter } : undefined,
      });
      setRequests(data.requests || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load stock requests.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleStatusChange = async (req: StockRequest, nextStatus: StockRequest['status']) => {
    setUpdatingId(req._id);
    try {
      await api.patch(`/admin/stock-requests/${req._id}`, {
        status: nextStatus,
        adminNote: req.adminNote || '',
      });
      setRequests((prev) =>
        prev.map((r) => (r._id === req._id ? { ...r, status: nextStatus } : r))
      );
      toast.success(`Request marked as ${nextStatus}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (req: StockRequest) => {
    if (!window.confirm(`Delete stock request from "${req.customerName}"?`)) return;
    try {
      await api.delete(`/admin/stock-requests/${req._id}`);
      setRequests((prev) => prev.filter((r) => r._id !== req._id));
      toast.info('Stock request deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Inventory Demand</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal">
            Out-of-Stock Product Requests
          </h1>
          <p className="mt-1 text-sm text-brand-slate">
            Customer requests submitted for out-of-stock products from the storefront.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto py-2 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="contacted">Contacted</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button type="button" onClick={loadRequests} className="btn-secondary px-3 py-2 text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-10 text-brand-slate">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center">
            <BellRing className="mx-auto h-9 w-9 text-brand-slate/40" />
            <p className="mt-2 font-heading text-base font-semibold text-brand-charcoal">
              No stock requests yet
            </p>
            <p className="mt-1 text-xs text-brand-slate">
              When customers request an out-of-stock product, their details will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Requested Qty</th>
                  <th className="px-4 py-3 font-semibold">Note</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-brand-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 shrink-0 text-brand-primary" />
                        <div>
                          <p className="font-semibold text-brand-charcoal">{req.productName}</p>
                          {req.productSku && (
                            <p className="font-mono text-[11px] text-brand-slate">SKU: {req.productSku}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-charcoal">{req.customerName}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-brand-primary tabular-nums">
                        <Phone className="h-3 w-3" /> {req.customerPhone}
                      </p>
                      {req.customerEmail && (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-brand-slate">
                          <Mail className="h-3 w-3" /> {req.customerEmail}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums text-brand-charcoal">
                      {req.requestedQuantity}
                    </td>
                    <td className="max-w-[220px] px-4 py-3 text-brand-body">
                      <p className="line-clamp-2">{req.note || '—'}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-brand-slate">
                      {formatDateTime(req.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={req.status}
                        disabled={updatingId === req._id}
                        onChange={(e) =>
                          handleStatusChange(req, e.target.value as StockRequest['status'])
                        }
                        className={`rounded border px-2 py-1 text-[11px] font-semibold capitalize focus:outline-none ${
                          STATUS_BADGES[req.status]
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="fulfilled">Fulfilled</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={buildWhatsAppFollowUp(req)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded bg-[#25D366] px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#1EB958]"
                        >
                          WhatsApp <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(req)}
                          title="Delete request"
                          className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
    </div>
  );
};
