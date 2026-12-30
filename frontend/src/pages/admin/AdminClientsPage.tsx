import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Upload, Loader2, X, Building2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import type { ClientEntry } from '../../types';
import { extractErrorMessage } from '../../utils/format';

const SECTOR_OPTIONS = [
  'Hospital & Clinic',
  'Diagnostic Center',
  'Medical & Educational Institution',
  'Research Laboratory',
  'Agro & Textile Industry',
  'Industrial & Commercial',
  'Healthcare Retailer',
];

export const AdminClientsPage: React.FC = () => {
  const toast = useToast();
  const { refreshSiteData } = useSite();

  const [clients, setClients] = useState<ClientEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingIdx, setEditingIdx] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<ClientEntry>({
    name: '',
    sector: 'Hospital & Clinic',
    location: 'Chattogram, Bangladesh',
    description: '',
    logoUrl: '',
    logoPublicId: '',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/settings');
        setClients(data.settings?.clients || []);
      } catch (err) {
        toast.error(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  const persistClients = async (nextList: ClientEntry[], successMessage: string) => {
    setSaving(true);
    try {
      const { data } = await api.patch('/admin/settings', { clients: nextList });
      setClients(data.settings?.clients || nextList);
      await refreshSiteData();
      toast.success(successMessage);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openAdd = () => {
    setDraft({
      name: '',
      sector: 'Hospital & Clinic',
      location: 'Chattogram, Bangladesh',
      description: '',
      logoUrl: '',
      logoPublicId: '',
      isActive: true,
    });
    setEditingIdx('new');
  };

  const openEdit = (idx: number) => {
    setDraft({ ...clients[idx] });
    setEditingIdx(idx);
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload/single?folder=clients', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const img = data.images?.[0];
      if (img) {
        setDraft((prev) => ({ ...prev, logoUrl: img.url, logoPublicId: img.publicId }));
        toast.success('Client logo uploaded.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Logo upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    const next =
      editingIdx === 'new'
        ? [...clients, draft]
        : clients.map((item, i) => (i === editingIdx ? draft : item));
    await persistClients(next, editingIdx === 'new' ? 'Client added.' : 'Client updated.');
    setEditingIdx(null);
  };

  const handleDelete = async (idx: number) => {
    if (!window.confirm(`Remove "${clients[idx].name}" from Our Clients?`)) return;
    const next = clients.filter((_, i) => i !== idx);
    await persistClients(next, 'Client removed.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Our Clients Logo Management</h1>
          <p className="mt-1 text-sm text-brand-slate">
            Upload client organization logos to Cloudinary. Active client logos glide automatically in the &ldquo;Our Clients&rdquo; strip on the homepage.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Client
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading clients...</div>
        ) : clients.length === 0 ? (
          <div className="p-10 text-center">
            <Building2 className="mx-auto h-9 w-9 text-brand-slate/60" />
            <p className="mt-2 font-heading text-base font-semibold">No clients added yet</p>
            <p className="mt-1 text-xs text-brand-slate">Click &ldquo;Add Client&rdquo; to showcase hospitals, laboratories, or industrial partners.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Organization</th>
                  <th className="px-4 py-3 font-semibold">Sector</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Visibility</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {clients.map((c, idx) => (
                  <tr key={c._id || idx} className="hover:bg-brand-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-brand-slate-light bg-white p-1">
                          {c.logoUrl ? (
                            <img src={c.logoUrl} alt={c.name} className="max-h-full max-w-full object-contain" />
                          ) : (
                            <Building2 className="h-4 w-4 text-brand-primary" />
                          )}
                        </div>
                        <span className="font-semibold text-brand-charcoal">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-brand-body">{c.sector}</td>
                    <td className="px-4 py-3 text-brand-slate">{c.location}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {c.isActive ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(idx)}
                          className="rounded border border-brand-slate-light p-1.5 hover:bg-brand-primary-tint hover:text-brand-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(idx)}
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

      {editingIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <form onSubmit={handleSaveDraft} className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-slate-light pb-3">
              <h2 className="font-heading text-lg font-bold">
                {editingIdx === 'new' ? 'Add Client' : 'Edit Client'}
              </h2>
              <button type="button" onClick={() => setEditingIdx(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Client / Organization Name *</label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Sector</label>
                <select
                  value={draft.sector}
                  onChange={(e) => setDraft({ ...draft, sector: e.target.value })}
                  className="input-field"
                >
                  {SECTOR_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Location</label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Short Description (Optional)</label>
              <textarea
                rows={2}
                value={draft.description || ''}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold">Client Logo (Optional)</label>
              <div className="flex items-center gap-3">
                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  <span>{uploading ? 'Uploading...' : 'Upload Logo'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadLogo} className="hidden" />
                </label>
                <input
                  type="url"
                  value={draft.logoUrl || ''}
                  onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                  placeholder="Or paste logo URL"
                  className="input-field py-2 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                className="h-4 w-4 accent-brand-primary"
              />
              Visible on Our Clients page
            </label>

            <div className="flex justify-end gap-2 border-t border-brand-slate-light pt-4">
              <button type="button" onClick={() => setEditingIdx(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Client'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
