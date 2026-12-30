import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { FAQItem } from '../../types';
import { extractErrorMessage } from '../../utils/format';

export const AdminFaqsPage: React.FC = () => {
  const toast = useToast();
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<FAQItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/faqs');
      setFaqs(data.faqs || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        question: editing.question,
        answer: editing.answer,
        category: editing.category || 'General',
        displayOrder: Number(editing.displayOrder || 0),
        isPublished: editing.isPublished ?? true,
      };
      if (editing._id) {
        await api.patch(`/admin/faqs/${editing._id}`, payload);
        toast.success('FAQ updated.');
      } else {
        await api.post('/admin/faqs', payload);
        toast.success('FAQ created.');
      }
      setEditing(null);
      await loadFaqs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (faq: FAQItem) => {
    if (!window.confirm('Delete this FAQ entry?')) return;
    try {
      await api.delete(`/admin/faqs/${faq._id}`);
      toast.info('FAQ deleted.');
      await loadFaqs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= faqs.length) return;
    const next = [...faqs];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setFaqs(next.map((f, i) => ({ ...f, displayOrder: i + 1 })));
    try {
      await api.patch('/admin/faqs/reorder', {
        items: next.map((f, i) => ({ id: f._id, displayOrder: i + 1 })),
      });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">FAQ Management</h1>
          <p className="mt-1 text-sm text-brand-slate">Create, edit, reorder, and publish customer help questions.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              question: '',
              answer: '',
              category: 'General',
              displayOrder: faqs.length + 1,
              isPublished: true,
            })
          }
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add FAQ
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading FAQs...</div>
        ) : faqs.length === 0 ? (
          <div className="p-10 text-center text-sm text-brand-slate">No FAQ entries yet.</div>
        ) : (
          <ul className="divide-y divide-brand-slate-light/70">
            {faqs.map((faq, idx) => (
              <li key={faq._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col gap-1 pt-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveOrder(idx, -1)}
                      className="rounded border border-brand-slate-light p-1 hover:bg-brand-surface disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === faqs.length - 1}
                      onClick={() => moveOrder(idx, 1)}
                      className="rounded border border-brand-slate-light p-1 hover:bg-brand-surface disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-brand-primary-tint px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
                        {faq.category}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          faq.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {faq.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </div>
                    <p className="mt-1 font-heading text-sm font-bold text-brand-charcoal">{faq.question}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-brand-slate">{faq.answer}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing(faq)}
                    className="rounded border border-brand-slate-light p-1.5 hover:bg-brand-primary-tint hover:text-brand-primary"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(faq)}
                    className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-slate-light pb-3">
              <h2 className="font-heading text-lg font-bold">{editing._id ? 'Edit FAQ' : 'Add FAQ'}</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Category</label>
              <input
                type="text"
                value={editing.category || ''}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="Ordering, Payments, Delivery..."
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Question *</label>
              <input
                type="text"
                required
                value={editing.question || ''}
                onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Answer *</label>
              <textarea
                rows={4}
                required
                value={editing.answer || ''}
                onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
                className="input-field"
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={editing.isPublished ?? true}
                onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                className="h-4 w-4 accent-brand-primary"
              />
              Published on FAQ page
            </label>
            <div className="flex justify-end gap-2 border-t border-brand-slate-light pt-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save FAQ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
