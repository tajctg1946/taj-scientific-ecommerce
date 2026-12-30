import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, Upload, Loader2, Landmark, Globe, Truck } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import type { WebsiteSettings } from '../../types';
import { extractErrorMessage } from '../../utils/format';

type SettingsTab = 'payment' | 'content' | 'delivery';

export const AdminSettingsPage: React.FC = () => {
  const toast = useToast();
  const { refreshSiteData } = useSite();

  const [tab, setTab] = useState<SettingsTab>('payment');
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/settings');
        setSettings(data.settings);
      } catch (err) {
        toast.error(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setUploadingHero(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload/single?folder=site', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const img = data.images?.[0];
      if (img) {
        setSettings({
          ...settings,
          hero: { ...settings.hero, imageUrl: img.url, imagePublicId: img.publicId },
        });
        toast.success('Hero image uploaded.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Hero image upload failed.'));
    } finally {
      setUploadingHero(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const { data } = await api.patch('/admin/settings', settings);
      setSettings(data.settings);
      await refreshSiteData();
      toast.success('Website settings saved and published.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="p-8 text-sm text-brand-slate">Loading configuration...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Settings &amp; Content Management</h1>
          <p className="mt-1 text-sm text-brand-slate">
            Configure Payment Methods (Bank Transfer, bKash, COD), Delivery Charges, and Website Corporate Content.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-brand-slate-light pb-3">
        {[
          { id: 'payment' as SettingsTab, label: 'Payment Settings', icon: Landmark },
          { id: 'content' as SettingsTab, label: 'Website Content & Socials', icon: Globe },
          { id: 'delivery' as SettingsTab, label: 'Delivery Settings', icon: Truck },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              tab === id
                ? 'bg-brand-primary text-white'
                : 'border border-brand-slate-light bg-white text-brand-charcoal hover:bg-brand-primary-tint'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* PAYMENT SETTINGS TAB */}
      {tab === 'payment' && (
        <div className="space-y-6">
          {/* Online Bank Transfer */}
          <div className="card-surface space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">Online Bank Transfer</h2>
              <label className="flex items-center gap-2 text-sm font-semibold text-brand-primary">
                <input
                  type="checkbox"
                  checked={settings.paymentSettings.bankTransfer.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bankTransfer: { ...settings.paymentSettings.bankTransfer, enabled: e.target.checked },
                      },
                    })
                  }
                  className="h-4 w-4 accent-brand-primary"
                />
                Enabled at Checkout
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Bank Name</label>
                <input
                  type="text"
                  value={settings.paymentSettings.bankTransfer.bankName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bankTransfer: { ...settings.paymentSettings.bankTransfer, bankName: e.target.value },
                      },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Account Holder Name</label>
                <input
                  type="text"
                  value={settings.paymentSettings.bankTransfer.accountHolderName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bankTransfer: { ...settings.paymentSettings.bankTransfer, accountHolderName: e.target.value },
                      },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Account Number</label>
                <input
                  type="text"
                  value={settings.paymentSettings.bankTransfer.accountNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bankTransfer: { ...settings.paymentSettings.bankTransfer, accountNumber: e.target.value },
                      },
                    })
                  }
                  className="input-field font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Branch</label>
                <input
                  type="text"
                  value={settings.paymentSettings.bankTransfer.branch}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bankTransfer: { ...settings.paymentSettings.bankTransfer, branch: e.target.value },
                      },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Routing Number (where applicable)</label>
                <input
                  type="text"
                  value={settings.paymentSettings.bankTransfer.routingNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bankTransfer: { ...settings.paymentSettings.bankTransfer, routingNumber: e.target.value },
                      },
                    })
                  }
                  className="input-field font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Payment Instructions</label>
                <textarea
                  rows={2}
                  value={settings.paymentSettings.bankTransfer.instructions}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bankTransfer: { ...settings.paymentSettings.bankTransfer, instructions: e.target.value },
                      },
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* bKash */}
          <div className="card-surface space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">bKash Payment</h2>
              <label className="flex items-center gap-2 text-sm font-semibold text-brand-primary">
                <input
                  type="checkbox"
                  checked={settings.paymentSettings.bkash.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bkash: { ...settings.paymentSettings.bkash, enabled: e.target.checked },
                      },
                    })
                  }
                  className="h-4 w-4 accent-brand-primary"
                />
                Enabled at Checkout
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">bKash Payment / Merchant Number</label>
                <input
                  type="text"
                  value={settings.paymentSettings.bkash.merchantNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bkash: { ...settings.paymentSettings.bkash, merchantNumber: e.target.value },
                      },
                    })
                  }
                  placeholder="01XXXXXXXXX"
                  className="input-field font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Account Type</label>
                <select
                  value={settings.paymentSettings.bkash.accountType}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bkash: {
                          ...settings.paymentSettings.bkash,
                          accountType: e.target.value as 'Merchant' | 'Personal',
                        },
                      },
                    })
                  }
                  className="input-field"
                >
                  <option value="Merchant">Merchant</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Integration Mode</label>
                <select
                  value={settings.paymentSettings.bkash.mode}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bkash: { ...settings.paymentSettings.bkash, mode: e.target.value as 'manual' | 'gateway' },
                      },
                    })
                  }
                  className="input-field"
                >
                  <option value="manual">Manual Verification (TrxID)</option>
                  <option value="gateway">Official bKash Gateway (requires server credentials)</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-semibold">bKash Payment Instructions</label>
                <textarea
                  rows={2}
                  value={settings.paymentSettings.bkash.instructions}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        bkash: { ...settings.paymentSettings.bkash, instructions: e.target.value },
                      },
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Cash on Delivery */}
          <div className="card-surface space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">Cash on Delivery</h2>
              <label className="flex items-center gap-2 text-sm font-semibold text-brand-primary">
                <input
                  type="checkbox"
                  checked={settings.paymentSettings.cashOnDelivery.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentSettings: {
                        ...settings.paymentSettings,
                        cashOnDelivery: { ...settings.paymentSettings.cashOnDelivery, enabled: e.target.checked },
                      },
                    })
                  }
                  className="h-4 w-4 accent-brand-primary"
                />
                Enabled at Checkout
              </label>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">COD Instructions</label>
              <textarea
                rows={2}
                value={settings.paymentSettings.cashOnDelivery.instructions}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    paymentSettings: {
                      ...settings.paymentSettings,
                      cashOnDelivery: { ...settings.paymentSettings.cashOnDelivery, instructions: e.target.value },
                    },
                  })
                }
                className="input-field"
              />
            </div>
          </div>
        </div>
      )}

      {/* WEBSITE CONTENT TAB */}
      {tab === 'content' && (
        <div className="space-y-6">
          {/* Hero Section */}
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">Homepage Hero Section</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Badge Label</label>
                <input
                  type="text"
                  value={settings.hero.badge}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, badge: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Hero Headline</label>
                <input
                  type="text"
                  value={settings.hero.headline}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, headline: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Hero Subheadline</label>
                <textarea
                  rows={2}
                  value={settings.hero.subheadline}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, subheadline: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Primary CTA Button Text</label>
                <input
                  type="text"
                  value={settings.hero.primaryCtaLabel}
                  onChange={(e) =>
                    setSettings({ ...settings, hero: { ...settings.hero, primaryCtaLabel: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Secondary CTA Button Text</label>
                <input
                  type="text"
                  value={settings.hero.secondaryCtaLabel}
                  onChange={(e) =>
                    setSettings({ ...settings, hero: { ...settings.hero, secondaryCtaLabel: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-semibold">Hero Visual Image (Optional — Cloudinary)</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="btn-secondary cursor-pointer py-2 text-xs">
                    {uploadingHero ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    <span>{uploadingHero ? 'Uploading...' : 'Upload Hero Image'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleHeroImageUpload} className="hidden" />
                  </label>
                  <input
                    type="url"
                    value={settings.hero.imageUrl || ''}
                    onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, imageUrl: e.target.value } })}
                    placeholder="Or paste image URL (leave empty for default brand showcase)"
                    className="input-field flex-1 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Company Profile & Contact Info */}
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">Company Profile &amp; Contact Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Company Name</label>
                <input
                  type="text"
                  value={settings.company.name}
                  onChange={(e) => setSettings({ ...settings, company: { ...settings.company, name: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Contact Phone</label>
                <input
                  type="text"
                  value={settings.company.phone}
                  onChange={(e) => setSettings({ ...settings, company: { ...settings.company, phone: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Contact Email</label>
                <input
                  type="email"
                  value={settings.company.email}
                  onChange={(e) => setSettings({ ...settings, company: { ...settings.company, email: e.target.value } })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Office Address</label>
                <input
                  type="text"
                  value={settings.company.address}
                  onChange={(e) =>
                    setSettings({ ...settings, company: { ...settings.company, address: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Business Hours / Timing</label>
                <input
                  type="text"
                  value={settings.company.businessHours || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, company: { ...settings.company, businessHours: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Short Company Introduction (Homepage)</label>
                <textarea
                  rows={2}
                  value={settings.company.shortDescription}
                  onChange={(e) =>
                    setSettings({ ...settings, company: { ...settings.company, shortDescription: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">About Us — Company Introduction</label>
                <textarea
                  rows={3}
                  value={settings.company.aboutIntroduction}
                  onChange={(e) =>
                    setSettings({ ...settings, company: { ...settings.company, aboutIntroduction: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Import &amp; Distribution Description</label>
                <textarea
                  rows={2}
                  value={settings.company.importAndDistribution}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      company: { ...settings.company, importAndDistribution: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Why Choose Us */}
          <div className="card-surface space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">Why Choose Us Section</h2>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    whyChooseUs: [...settings.whyChooseUs, { title: '', description: '', icon: 'ShieldCheck' }],
                  })
                }
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>
            <div className="space-y-3">
              {settings.whyChooseUs.map((item, idx) => (
                <div key={idx} className="grid gap-2 rounded-md border border-brand-slate-light p-3 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Title"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...settings.whyChooseUs];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setSettings({ ...settings, whyChooseUs: next });
                    }}
                    className="input-field py-2 text-xs sm:col-span-4"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => {
                      const next = [...settings.whyChooseUs];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setSettings({ ...settings, whyChooseUs: next });
                    }}
                    className="input-field py-2 text-xs sm:col-span-7"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        whyChooseUs: settings.whyChooseUs.filter((_, i) => i !== idx),
                      })
                    }
                    className="flex items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Social Links & Footer */}
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">Social Media Links &amp; Footer</h2>
            <p className="text-xs text-brand-slate">Leave any social URL empty to display a clean placeholder until official URLs are supplied.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {(['facebook', 'instagram', 'linkedin', 'youtube', 'whatsapp'] as const).map((platform) => (
                <div key={platform}>
                  <label className="mb-1 block text-xs font-semibold capitalize">{platform} URL</label>
                  <input
                    type="url"
                    value={settings.socialLinks[platform] || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        socialLinks: { ...settings.socialLinks, [platform]: e.target.value },
                      })
                    }
                    placeholder={`https://${platform}.com/...`}
                    className="input-field"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Footer Description</label>
                <textarea
                  rows={2}
                  value={settings.footer.description}
                  onChange={(e) =>
                    setSettings({ ...settings, footer: { ...settings.footer, description: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELIVERY SETTINGS TAB */}
      {tab === 'delivery' && (
        <div className="card-surface space-y-5 p-6">
          <h2 className="font-heading text-lg font-bold text-brand-charcoal">Delivery Charges &amp; Areas (BDT)</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Default Delivery Charge (BDT ৳)</label>
              <input
                type="number"
                min={0}
                value={settings.deliverySettings.defaultCharge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    deliverySettings: { ...settings.deliverySettings, defaultCharge: Number(e.target.value) },
                  })
                }
                className="input-field tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Free Delivery Threshold (BDT ৳ — set 0 to disable)
              </label>
              <input
                type="number"
                min={0}
                value={settings.deliverySettings.freeDeliveryThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    deliverySettings: {
                      ...settings.deliverySettings,
                      freeDeliveryThreshold: Number(e.target.value),
                    },
                  })
                }
                className="input-field tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Estimated Delivery Information</label>
              <textarea
                rows={2}
                value={settings.deliverySettings.estimatedDeliveryText}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    deliverySettings: { ...settings.deliverySettings, estimatedDeliveryText: e.target.value },
                  })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-brand-slate-light pt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-brand-charcoal">Delivery Areas / Zones</h3>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    deliverySettings: {
                      ...settings.deliverySettings,
                      deliveryAreas: [
                        ...settings.deliverySettings.deliveryAreas,
                        { name: '', charge: 150, estimatedDays: '', isActive: true },
                      ],
                    },
                  })
                }
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Zone
              </button>
            </div>
            {settings.deliverySettings.deliveryAreas.map((area, idx) => (
              <div key={idx} className="grid gap-2 rounded-md border border-brand-slate-light p-3 sm:grid-cols-12">
                <input
                  type="text"
                  placeholder="Zone Name (e.g., Inside Chattogram)"
                  value={area.name}
                  onChange={(e) => {
                    const next = [...settings.deliverySettings.deliveryAreas];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setSettings({
                      ...settings,
                      deliverySettings: { ...settings.deliverySettings, deliveryAreas: next },
                    });
                  }}
                  className="input-field py-2 text-xs sm:col-span-5"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Charge (BDT)"
                  value={area.charge}
                  onChange={(e) => {
                    const next = [...settings.deliverySettings.deliveryAreas];
                    next[idx] = { ...next[idx], charge: Number(e.target.value) };
                    setSettings({
                      ...settings,
                      deliverySettings: { ...settings.deliverySettings, deliveryAreas: next },
                    });
                  }}
                  className="input-field py-2 text-xs sm:col-span-2 tabular-nums"
                />
                <input
                  type="text"
                  placeholder="Dispatch info"
                  value={area.estimatedDays || ''}
                  onChange={(e) => {
                    const next = [...settings.deliverySettings.deliveryAreas];
                    next[idx] = { ...next[idx], estimatedDays: e.target.value };
                    setSettings({
                      ...settings,
                      deliverySettings: { ...settings.deliverySettings, deliveryAreas: next },
                    });
                  }}
                  className="input-field py-2 text-xs sm:col-span-3"
                />
                <label className="flex items-center justify-center gap-1 text-xs sm:col-span-1">
                  <input
                    type="checkbox"
                    checked={area.isActive}
                    onChange={(e) => {
                      const next = [...settings.deliverySettings.deliveryAreas];
                      next[idx] = { ...next[idx], isActive: e.target.checked };
                      setSettings({
                        ...settings,
                        deliverySettings: { ...settings.deliverySettings, deliveryAreas: next },
                      });
                    }}
                    className="h-4 w-4 accent-brand-primary"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      deliverySettings: {
                        ...settings.deliverySettings,
                        deliveryAreas: settings.deliverySettings.deliveryAreas.filter((_, i) => i !== idx),
                      },
                    })
                  }
                  className="flex items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50 sm:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
};
