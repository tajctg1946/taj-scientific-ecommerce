import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, ArrowUp, ArrowDown, Upload, Loader2, X, Layers } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import type { Category } from '../../types';
import { extractErrorMessage } from '../../utils/format';

export const AdminCategoriesPage: React.FC = () => {
  const toast = useToast();
  const { refreshSiteData } = useSite();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [subcatInput, setSubcatInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/categories');
      setCategories(data.categories || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openModal = (cat?: Category) => {
    if (cat) {
      setEditing(cat);
      setSubcatInput((cat.subcategories || []).join(', '));
    } else {
      setEditing({
        name: '',
        description: '',
        image: { url: '', publicId: '' },
        displayOrder: categories.length + 1,
        isActive: true,
      });
      setSubcatInput('');
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload/single?folder=categories', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const img = data.images?.[0];
      if (img) {
        setEditing({ ...editing, image: { url: img.url, publicId: img.publicId } });
        toast.success('Category image uploaded.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Image upload failed.'));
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
        image: editing.image || { url: '', publicId: '' },
        subcategories: subcatInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        displayOrder: Number(editing.displayOrder || 0),
        isActive: editing.isActive ?? true,
      };
      if (editing._id) {
        await api.patch(`/admin/categories/${editing._id}`, payload);
        toast.success('Category updated.');
      } else {
        await api.post('/admin/categories', payload);
        toast.success('Category created.');
      }
      setEditing(null);
      await loadCategories();
      await refreshSiteData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${cat._id}`);
      toast.info('Category deleted.');
      await loadCategories();
      await refreshSiteData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const items = reordered.map((cat, idx) => ({ id: cat._id, displayOrder: idx + 1 }));
    setCategories(reordered.map((c, idx) => ({ ...c, displayOrder: idx + 1 })));
    try {
      await api.patch('/admin/categories/reorder', { items });
      await refreshSiteData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Category Management</h1>
          <p className="mt-1 text-sm text-brand-slate">
            Create, reorder, and toggle product categories. Updates reflect automatically in the homepage and navigation bar.
          </p>
        </div>
        <button type="button" onClick={() => openModal()} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center">
            <Layers className="mx-auto h-9 w-9 text-brand-slate/60" />
            <p className="mt-2 font-heading text-base font-semibold">No categories created yet</p>
            <p className="mt-1 text-xs text-brand-slate">Add categories such as Laboratory Equipment or Surgical Instruments.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Products</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {categories.map((cat, idx) => (
                  <tr key={cat._id} className="hover:bg-brand-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveOrder(idx, -1)}
                          className="rounded border border-brand-slate-light p-1 hover:bg-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1}
                          onClick={() => moveOrder(idx, 1)}
                          className="rounded border border-brand-slate-light p-1 hover:bg-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded border border-brand-slate-light bg-brand-surface">
                          {cat.image?.url ? (
                            <img src={cat.image.url} alt={cat.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-brand-slate/40">
                              <Layers className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-brand-charcoal">{cat.name}</p>
                          <p className="font-mono text-[11px] text-brand-slate">/{cat.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{cat.productCount ?? 0}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          cat.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {cat.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openModal(cat)}
                          className="rounded border border-brand-slate-light p-1.5 hover:bg-brand-primary-tint hover:text-brand-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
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
              <h2 className="font-heading text-lg font-bold">
                {editing._id ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Category Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="e.g., Laboratory Equipment"
                className="input-field"
              />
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

            <div>
              <label className="mb-1 block text-xs font-semibold">Subcategories (comma-separated)</label>
              <input
                type="text"
                value={subcatInput}
                onChange={(e) => setSubcatInput(e.target.value)}
                placeholder="e.g., Microscopes, Centrifuges, Incubators"
                className="input-field"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold">Category Image</label>
              <div className="flex items-center gap-3">
                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  <span>{uploading ? 'Uploading...' : 'Upload to Cloudinary'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadImage} className="hidden" />
                </label>
                <input
                  type="url"
                  value={editing.image?.url || ''}
                  onChange={(e) => setEditing({ ...editing, image: { url: e.target.value } })}
                  placeholder="Or paste image URL"
                  className="input-field py-2 text-xs"
                />
              </div>
              {editing.image?.url && (
                <img src={editing.image.url} alt="" className="h-20 w-32 rounded border object-cover" />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Display Order</label>
                <input
                  type="number"
                  value={editing.displayOrder ?? 0}
                  onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editing.isActive ?? true}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                    className="h-4 w-4 accent-brand-primary"
                  />
                  Active / Enabled
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-brand-slate-light pt-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
