import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Upload, Loader2, X, Newspaper, Mail } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import type { MediaPost } from '../../types';
import { extractErrorMessage, formatDate } from '../../utils/format';

interface Subscriber {
  _id: string;
  email: string;
  name?: string;
  organization?: string;
  createdAt: string;
}

export const AdminMediaNewsletterPage: React.FC = () => {
  const toast = useToast();
  const { refreshSiteData } = useSite();

  const [tab, setTab] = useState<'media' | 'subscribers'>('media');
  const [posts, setPosts] = useState<MediaPost[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingIdx, setEditingIdx] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<MediaPost>({
    title: '',
    category: 'Company News',
    publishedDate: new Date().toISOString().slice(0, 10),
    summary: '',
    content: '',
    imageUrl: '',
    imagePublicId: '',
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, subRes] = await Promise.all([
        api.get('/admin/settings'),
        api.get('/admin/newsletter'),
      ]);
      setPosts(settingsRes.data?.settings?.mediaPosts || []);
      setSubscribers(subRes.data?.subscribers || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const persistPosts = async (nextPosts: MediaPost[], msg: string) => {
    setSaving(true);
    try {
      const { data } = await api.patch('/admin/settings', { mediaPosts: nextPosts });
      setPosts(data.settings?.mediaPosts || nextPosts);
      await refreshSiteData();
      toast.success(msg);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload/single?folder=site', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const img = data.images?.[0];
      if (img) {
        setDraft((prev) => ({ ...prev, imageUrl: img.url, imagePublicId: img.publicId }));
        toast.success('Media image uploaded.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const next =
      editingIdx === 'new'
        ? [draft, ...posts]
        : posts.map((p, i) => (i === editingIdx ? draft : p));
    await persistPosts(next, editingIdx === 'new' ? 'Media post published.' : 'Media post updated.');
    setEditingIdx(null);
  };

  const handleDeletePost = async (idx: number) => {
    if (!window.confirm(`Delete post "${posts[idx].title}"?`)) return;
    await persistPosts(
      posts.filter((_, i) => i !== idx),
      'Media post deleted.'
    );
  };

  const handleDeleteSubscriber = async (sub: Subscriber) => {
    if (!window.confirm(`Remove subscriber ${sub.email}?`)) return;
    try {
      await api.delete(`/admin/newsletter/${sub._id}`);
      toast.info('Subscriber removed.');
      setSubscribers((prev) => prev.filter((s) => s._id !== sub._id));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Media &amp; Newsletter</h1>
          <p className="mt-1 text-sm text-brand-slate">
            Publish newsroom updates and manage newsletter subscribers.
          </p>
        </div>
        {tab === 'media' && (
          <button
            type="button"
            onClick={() => {
              setDraft({
                title: '',
                category: 'Company News',
                publishedDate: new Date().toISOString().slice(0, 10),
                summary: '',
                content: '',
                imageUrl: '',
                imagePublicId: '',
                isPublished: true,
              });
              setEditingIdx('new');
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> New Media Post
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-brand-slate-light pb-3">
        <button
          type="button"
          onClick={() => setTab('media')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold ${
            tab === 'media'
              ? 'bg-brand-primary text-white'
              : 'border border-brand-slate-light bg-white text-brand-charcoal hover:bg-brand-primary-tint'
          }`}
        >
          <Newspaper className="h-4 w-4" /> Media Posts ({posts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('subscribers')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold ${
            tab === 'subscribers'
              ? 'bg-brand-primary text-white'
              : 'border border-brand-slate-light bg-white text-brand-charcoal hover:bg-brand-primary-tint'
          }`}
        >
          <Mail className="h-4 w-4" /> Newsletter Subscribers ({subscribers.length})
        </button>
      </div>

      {tab === 'media' ? (
        <div className="card-surface overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-brand-slate">Loading media posts...</div>
          ) : posts.length === 0 ? (
            <div className="p-10 text-center text-sm text-brand-slate">
              No media posts yet. Click &ldquo;New Media Post&rdquo; to publish an announcement.
            </div>
          ) : (
            <ul className="divide-y divide-brand-slate-light/70">
              {posts.map((post, idx) => (
                <li key={post._id || idx} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-brand-primary-tint px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
                        {post.category}
                      </span>
                      <span className="text-[11px] text-brand-slate">{post.publishedDate}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          post.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {post.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="mt-1 font-heading text-sm font-bold text-brand-charcoal">{post.title}</p>
                    {post.summary && <p className="mt-0.5 line-clamp-2 text-xs text-brand-slate">{post.summary}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDraft({ ...post });
                        setEditingIdx(idx);
                      }}
                      className="rounded border border-brand-slate-light p-1.5 hover:bg-brand-primary-tint hover:text-brand-primary"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(idx)}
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
      ) : (
        <div className="card-surface overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-brand-slate">Loading subscribers...</div>
          ) : subscribers.length === 0 ? (
            <div className="p-10 text-center text-sm text-brand-slate">No newsletter subscribers yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Organization</th>
                    <th className="px-4 py-3 font-semibold">Subscribed On</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-slate-light/60">
                  {subscribers.map((sub) => (
                    <tr key={sub._id} className="hover:bg-brand-surface/50">
                      <td className="px-4 py-3 font-semibold text-brand-charcoal">{sub.email}</td>
                      <td className="px-4 py-3 text-brand-body">{sub.name || '—'}</td>
                      <td className="px-4 py-3 text-brand-slate">{sub.organization || '—'}</td>
                      <td className="px-4 py-3 text-brand-slate">{formatDate(sub.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteSubscriber(sub)}
                          className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {editingIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <form onSubmit={handleSavePost} className="max-h-[90vh] w-full max-w-xl overflow-y-auto space-y-4 rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-slate-light pb-3">
              <h2 className="font-heading text-lg font-bold">
                {editingIdx === 'new' ? 'New Media Post' : 'Edit Media Post'}
              </h2>
              <button type="button" onClick={() => setEditingIdx(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Headline / Title *</label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Category</label>
                <input
                  type="text"
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  placeholder="Company News, Exhibition, Product Launch"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Date</label>
                <input
                  type="date"
                  value={draft.publishedDate}
                  onChange={(e) => setDraft({ ...draft, publishedDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Short Summary</label>
              <input
                type="text"
                value={draft.summary}
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Full Article / Notice</label>
              <textarea
                rows={4}
                value={draft.content}
                onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold">Banner Image (Optional)</label>
              <div className="flex items-center gap-3">
                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadImage} className="hidden" />
                </label>
                <input
                  type="url"
                  value={draft.imageUrl || ''}
                  onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                  placeholder="Or paste image URL"
                  className="input-field py-2 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                className="h-4 w-4 accent-brand-primary"
              />
              Published on Media &amp; Newsletter page
            </label>

            <div className="flex justify-end gap-2 border-t border-brand-slate-light pt-4">
              <button type="button" onClick={() => setEditingIdx(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Post'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
