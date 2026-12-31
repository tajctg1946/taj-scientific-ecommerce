import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Upload,
  Star,
  Loader2,
  Package,
  Eye,
  EyeOff,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import type { Brand, Category, Product, ProductImage, ProductSpecification } from '../../types';
import { extractErrorMessage, formatBDT, getEffectivePrice, getPrimaryImage, hasValidDiscount } from '../../utils/format';

interface ProductFormState {
  _id?: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  brand: string;
  category: string;
  subcategory: string;
  instrumentType: string;
  manufacturer: string;
  countryOfOrigin: string;
  images: ProductImage[];
  price: string;
  discountPrice: string;
  stock: string;
  lowStockThreshold: string;
  availabilityStatus: 'in_stock' | 'out_of_stock' | 'preorder' | 'discontinued';
  specifications: ProductSpecification[];
  features: string[];
  isFeatured: boolean;
  isPublished: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  slug: '',
  sku: '',
  shortDescription: '',
  description: '',
  brand: '',
  category: '',
  subcategory: '',
  instrumentType: '',
  manufacturer: '',
  countryOfOrigin: 'China',
  images: [],
  price: '',
  discountPrice: '',
  stock: '10',
  lowStockThreshold: '5',
  availabilityStatus: 'in_stock',
  specifications: [{ group: 'Technical', label: '', value: '' }],
  features: [''],
  isFeatured: false,
  isPublished: true,
};

export const AdminProductsPage: React.FC = () => {
  const toast = useToast();
  const { refreshSiteData } = useSite();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        api.get('/admin/products', { params: { q: search || undefined, status: statusFilter || undefined, limit: 50 } }),
        api.get('/admin/categories'),
        api.get('/admin/brands'),
      ]);
      setProducts(prodRes.data?.products || []);
      setCategories(catRes.data?.categories || []);
      setBrands(brandRes.data?.brands || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load products.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
    });
    setManualImageUrl('');
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    const catId = typeof p.category === 'object' && p.category !== null ? p.category._id : String(p.category || '');
    const brandId = typeof p.brand === 'object' && p.brand !== null ? p.brand._id : String(p.brand || '');
    setForm({
      _id: p._id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      shortDescription: p.shortDescription || '',
      description: p.description,
      brand: brandId,
      category: catId,
      subcategory: p.subcategory || '',
      instrumentType: p.instrumentType || '',
      manufacturer: p.manufacturer || '',
      countryOfOrigin: p.countryOfOrigin || 'China',
      images: p.images || [],
      price: String(p.price),
      discountPrice: hasValidDiscount(p.price, p.discountPrice) ? String(p.discountPrice) : '',
      stock: String(p.stock),
      lowStockThreshold: String(p.lowStockThreshold ?? 5),
      availabilityStatus: p.availabilityStatus,
      specifications: p.specifications?.length ? p.specifications : [{ group: 'Technical', label: '', value: '' }],
      features: p.features?.length ? p.features : [''],
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
    });
    setManualImageUrl('');
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('images', f));
      const { data } = await api.post('/admin/upload/multiple?folder=products', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const newImgs: ProductImage[] = (data.images || []).map((img: { url: string; publicId: string }, idx: number) => ({
        url: img.url,
        publicId: img.publicId,
        alt: form.name,
        isPrimary: form.images.length === 0 && idx === 0,
      }));
      setForm((prev) => ({ ...prev, images: [...prev.images, ...newImgs] }));
      toast.success(`Uploaded ${newImgs.length} image(s) to Cloudinary.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Image upload failed. Check Cloudinary configuration.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addManualImageUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: trimmed, alt: prev.name, isPrimary: prev.images.length === 0 }],
    }));
    setManualImageUrl('');
  };

  const setPrimaryImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => ({ ...img, isPrimary: i === idx })),
    }));
  };

  const removeImage = (idx: number) => {
    setForm((prev) => {
      const remaining = prev.images.filter((_, i) => i !== idx);
      if (remaining.length > 0 && !remaining.some((r) => r.isPrimary)) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      return { ...prev, images: remaining };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category) {
      toast.error('Please create and select a category first.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        sku: form.sku,
        shortDescription: form.shortDescription,
        description: form.description,
        brand: form.brand || null,
        category: form.category,
        subcategory: form.subcategory,
        instrumentType: form.instrumentType,
        manufacturer: form.manufacturer,
        countryOfOrigin: form.countryOfOrigin,
        images: form.images,
        price: Number(form.price),
        discountPrice:
          !form.discountPrice.trim() || Number(form.discountPrice) <= 0
            ? null
            : Number(form.discountPrice),
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold || 5),
        availabilityStatus: form.availabilityStatus,
        specifications: form.specifications.filter((s) => s.label.trim() && s.value.trim()),
        features: form.features.map((f) => f.trim()).filter(Boolean),
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
      };

      if (form._id) {
        await api.patch(`/admin/products/${form._id}`, payload);
        toast.success('Product updated.');
      } else {
        await api.post('/admin/products', payload);
        toast.success('Product created.');
      }
      setModalOpen(false);
      await loadData();
      await refreshSiteData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}" permanently?`)) return;
    try {
      await api.delete(`/admin/products/${p._id}`);
      toast.info('Product deleted.');
      await loadData();
      await refreshSiteData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Product Management</h1>
          <p className="mt-1 text-sm text-brand-slate">
            Add, edit, price, and manage medical and scientific inventory with dynamic specifications.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU, or manufacturer..."
            className="input-field pl-9 py-2"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto py-2"
        >
          <option value="">All Statuses</option>
          <option value="published">Published Only</option>
          <option value="unpublished">Unpublished Drafts</option>
          <option value="low_stock">Low Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading inventory...</div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center">
            <Package className="mx-auto h-9 w-9 text-brand-slate/60" />
            <p className="mt-2 font-heading text-base font-semibold text-brand-charcoal">No products found</p>
            <p className="mt-1 text-xs text-brand-slate">Click &ldquo;Add Product&rdquo; to list your first equipment item.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category / Brand</th>
                  <th className="px-4 py-3 font-semibold">Price (BDT)</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Visibility</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {products.map((p) => {
                  const thumb = getPrimaryImage(p.images);
                  const catName = typeof p.category === 'object' && p.category !== null ? p.category.name : '—';
                  const brandName = typeof p.brand === 'object' && p.brand !== null ? p.brand.name : '—';
                  return (
                    <tr key={p._id} className="hover:bg-brand-surface/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-brand-slate-light bg-brand-surface p-1">
                            {thumb ? (
                              <img src={thumb} alt={p.name} className="h-full w-full object-contain" />
                            ) : (
                              <Package className="h-full w-full p-1.5 text-brand-slate/40" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-brand-charcoal">{p.name}</p>
                            <p className="font-mono text-[11px] text-brand-slate">SKU: {p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-brand-charcoal">{catName}</p>
                        <p className="text-[11px] text-brand-slate">{brandName}</p>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <p className="font-bold text-brand-primary">
                          {formatBDT(getEffectivePrice(p.price, p.discountPrice))}
                        </p>
                        {hasValidDiscount(p.price, p.discountPrice) && (
                          <p className="text-[11px] text-brand-slate line-through">{formatBDT(p.price)}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 font-semibold ${
                            p.stock <= 0
                              ? 'border-red-200 bg-red-50 text-red-700'
                              : p.stock <= p.lowStockThreshold
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                              p.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {p.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                            {p.isPublished ? 'Published' : 'Draft'}
                          </span>
                          {p.isFeatured && (
                            <span className="rounded bg-brand-gold-tint px-2 py-0.5 text-[11px] font-semibold text-brand-gold-dark">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="rounded border border-brand-slate-light p-1.5 text-brand-charcoal hover:bg-brand-primary-tint hover:text-brand-primary"
                            title="Edit product"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-brand-slate-light bg-white px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">
                {form._id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6 p-6">
              {/* Basic Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">SKU / Product Code *</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                    placeholder="e.g., TAJ-LAB-204"
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">URL Slug (auto-generated if blank)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Brand</label>
                  <select
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="input-field"
                  >
                    <option value="">No Brand Assigned</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Subcategory</label>
                  <input
                    type="text"
                    value={form.subcategory}
                    onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Instrument Type</label>
                  <input
                    type="text"
                    value={form.instrumentType}
                    onChange={(e) => setForm({ ...form, instrumentType: e.target.value })}
                    placeholder="e.g., Benchtop Analyzer, Surgical Forceps"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Manufacturer</label>
                  <input
                    type="text"
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Country of Origin</label>
                  <input
                    type="text"
                    value={form.countryOfOrigin}
                    onChange={(e) => setForm({ ...form, countryOfOrigin: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Pricing & Inventory */}
              <div className="grid gap-4 rounded-md border border-brand-slate-light bg-brand-surface p-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Selling Price (BDT ৳) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    step="any"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Discounted Price (Optional)</label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={form.discountPrice}
                    onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                    className="input-field tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="input-field tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Availability Status</label>
                  <select
                    value={form.availabilityStatus}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        availabilityStatus: e.target.value as ProductFormState['availabilityStatus'],
                      })
                    }
                    className="input-field"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="preorder">Pre-Order</option>
                    <option value="discontinued">Discontinued</option>
                  </select>
                </div>
              </div>

              {/* Descriptions */}
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Short Description</label>
                  <input
                    type="text"
                    value={form.shortDescription}
                    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Full Product Description *</label>
                  <textarea
                    rows={4}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Multi-Image Cloudinary Uploader */}
              <div className="space-y-3 rounded-md border border-brand-slate-light p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-sm font-bold text-brand-charcoal">Product Images (Cloudinary)</h3>
                    <p className="text-xs text-brand-slate">Upload multiple images and click the star icon to set the primary image.</p>
                  </div>
                  <label className="btn-secondary cursor-pointer py-2 text-xs">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    <span>{uploading ? 'Uploading...' : 'Upload Images'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="Or paste an existing Cloudinary / HTTPS image URL"
                    className="input-field py-2 text-xs"
                  />
                  <button type="button" onClick={addManualImageUrl} className="btn-secondary shrink-0 px-3 py-2 text-xs">
                    Add URL
                  </button>
                </div>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {form.images.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className={`relative overflow-hidden rounded-md border p-2 ${
                          img.isPrimary ? 'border-brand-primary ring-2 ring-brand-primary/20' : 'border-brand-slate-light'
                        }`}
                      >
                        <img src={img.url} alt="" className="aspect-square w-full object-contain bg-brand-surface rounded" />
                        <div className="mt-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setPrimaryImage(idx)}
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                              img.isPrimary ? 'text-brand-gold-dark' : 'text-brand-slate hover:text-brand-primary'
                            }`}
                          >
                            <Star className={`h-3.5 w-3.5 ${img.isPrimary ? 'fill-brand-gold text-brand-gold' : ''}`} />
                            {img.isPrimary ? 'Primary' : 'Set Primary'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="text-red-600 hover:underline text-[11px]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Custom Technical Specifications */}
              <div className="space-y-3 rounded-md border border-brand-slate-light p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading text-sm font-bold text-brand-charcoal">
                      Custom Technical Specifications
                    </h3>
                    <p className="text-xs text-brand-slate">Add any custom specification rows tailored to this instrument.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        specifications: [...prev.specifications, { group: 'Technical', label: '', value: '' }],
                      }))
                    }
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Spec Row
                  </button>
                </div>

                <div className="space-y-2">
                  {form.specifications.map((spec, idx) => (
                    <div key={idx} className="grid gap-2 sm:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Group (e.g., Power)"
                        value={spec.group || ''}
                        onChange={(e) => {
                          const next = [...form.specifications];
                          next[idx] = { ...next[idx], group: e.target.value };
                          setForm({ ...form, specifications: next });
                        }}
                        className="input-field py-2 text-xs sm:col-span-3"
                      />
                      <input
                        type="text"
                        placeholder="Spec Name (e.g., Wavelength)"
                        value={spec.label}
                        onChange={(e) => {
                          const next = [...form.specifications];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setForm({ ...form, specifications: next });
                        }}
                        className="input-field py-2 text-xs sm:col-span-4"
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g., 340–900 nm)"
                        value={spec.value}
                        onChange={(e) => {
                          const next = [...form.specifications];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setForm({ ...form, specifications: next });
                        }}
                        className="input-field py-2 text-xs sm:col-span-4"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            specifications: form.specifications.filter((_, i) => i !== idx),
                          })
                        }
                        className="flex items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50 sm:col-span-1"
                        aria-label="Remove specification"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Features */}
              <div className="space-y-2 rounded-md border border-brand-slate-light p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-sm font-bold text-brand-charcoal">Product Features</h3>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, features: [...prev.features, ''] }))}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Feature
                  </button>
                </div>
                {form.features.map((feat, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => {
                        const next = [...form.features];
                        next[idx] = e.target.value;
                        setForm({ ...form, features: next });
                      }}
                      placeholder="Key product highlight..."
                      className="input-field py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, features: form.features.filter((_, i) => i !== idx) })}
                      className="rounded border border-red-200 px-2.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 text-sm font-medium text-brand-charcoal">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="h-4 w-4 accent-brand-primary"
                  />
                  Published (visible in storefront)
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-brand-charcoal">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="h-4 w-4 accent-brand-primary"
                  />
                  Mark as Featured Product
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-brand-slate-light pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving Product...' : form._id ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
