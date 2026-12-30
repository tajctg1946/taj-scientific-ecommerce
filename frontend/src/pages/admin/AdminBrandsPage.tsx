import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Upload, Loader2, X, Tag } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import type { Brand } from '../../types';
import { extractErrorMessage } from '../../utils/format';

export const AdminBrandsPage: React.FC = () => {
  const toast = useToast();
  const { refreshSiteData } = useSite();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Brand> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadBrands = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/brands');
      setBrands(data.brands || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload/single?folder=brands', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const img = data.images?.[0];
      if (img) {
        setEditing({ ...editing, logo: { url: img.url, publicId: img.publicId } });
        toast.success('Brand logo uploaded.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Logo upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        name: editing.name,
        slug: editing.slug || undefined,
        description: editing.description || '',
        logo: editing.logo || { url: '', publicId: '' },
        country: editing.country || '',
        website: editing.website || '',
        displayOrder: Number(editing.displayOrder || 0),
        isActive: editing.isActive ?? true,
      };
      if (editing._id) {
        await api.patch(`/admin/brands/${editing._id}`, payload);
        toast.success('Brand updated.');
      } else {
        await api.post('/admin/brands', payload);
        toast.success('Brand added.');
      }
      setEditing(null);
      await loadBrands();
      await refreshSiteData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (brand: Brand) => {
    if (!window.confirm(`Delete brand "${brand.name}"?`)) return;
    try {
      await api.delete(`/admin/brands/${brand._id}`);
      toast.info('Brand removed.');
      await loadBrands();
      await refreshSiteData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Brand Management</h1>
          <p className="mt-1 text-sm text-brand-slate">
            Manage medical equipment manufacturers, logos, and visibility across the homepage and product filters.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              description: '',
              country: 'China',
              logo: { url: '', publicId: '' },
              displayOrder: brands.length + 1,
              isActive: true,
            })
          }
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add Brand
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading brands...</div>
        ) : brands.length === 0 ? (
          <div className="p-10 text-center">
            <Tag className="mx-auto h-9 w-9 text-brand-slate/60" />
            <p className="mt-2 font-heading text-base font-semibold">No brands configured yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Brand</th>
                  <th className="px-4 py-3 font-semibold">Country</th>
                  <th className="px-4 py-3 font-semibold">Products</th>
                  <th className="px-4 py-3 font-semibold">Visibility</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {brands.map((b) => (
                  <tr key={b._id} className="hover:bg-brand-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-brand-slate-light bg-white p-1">
                          {b.logo?.url ? (
                            <img src={b.logo.url} alt={b.name} className="max-h-full max-w-full object-contain" />
                          ) : (
                            <Tag className="h-4 w-4 text-brand-slate/50" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-brand-charcoal">{b.name}</p>
                          <p className="font-mono text-[11px] text-brand-slate">/{b.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-brand-body">{b.country || '—'}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{b.productCount ?? 0}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {b.isActive ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(b)}
                          className="rounded border border-brand-slate-light p-1.5 hover:bg-brand-primary-tint hover:text-brand-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b)}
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

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-slate-light pb-3">
              <h2 className="font-heading text-lg font-bold">{editing._id ? 'Edit Brand' : 'Add Brand'}</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Brand Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Country</label>
                <input
                  type="text"
                  value={editing.country || ''}
                  onChange={(e) => setEditing({ ...editing, country: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Display Order</label>
                <input
                  type="number"
                  value={editing.displayOrder ?? 0}
                  onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Description</label>
              <textarea
                rows={2}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold">Brand Logo</label>
              <div className="flex items-center gap-3">
                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  <span>{uploading ? 'Uploading...' : 'Upload Logo'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadLogo} className="hidden" />
                </label>
                <input
                  type="url"
                  value={editing.logo?.url || ''}
                  onChange={(e) => setEditing({ ...editing, logo: { url: e.target.value } })}
                  placeholder="Or paste logo URL"
                  className="input-field py-2 text-xs"
                />
              </div>
              {editing.logo?.url && (
                <img src={editing.logo.url} alt="" className="h-14 rounded border bg-white p-1.5 object-contain" />
              )}
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={editing.isActive ?? true}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="h-4 w-4 accent-brand-primary"
              />
              Visible on website
            </label>

            <div className="flex justify-end gap-2 border-t border-brand-slate-light pt-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Brand'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
