import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Upload, Loader2, X, Newspaper, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import type { MediaPlatform, MediaPost } from '../../types';
import { extractErrorMessage } from '../../utils/format';

const PLATFORM_OPTIONS: Array<{ value: MediaPlatform; label: string; placeholder: string }> = [
  { value: 'Article', label: 'News / Newsletter Article', placeholder: 'Optional external reference URL' },
  { value: 'YouTube', label: 'YouTube Video / Short', placeholder: 'https://www.youtube.com/watch?v=...' },
  { value: 'Instagram', label: 'Instagram Post / Reel', placeholder: 'https://www.instagram.com/p/... or /reel/...' },
  { value: 'TikTok', label: 'TikTok Video', placeholder: 'https://www.tiktok.com/@username/video/...' },
  { value: 'Facebook', label: 'Facebook Post / Video', placeholder: 'https://www.facebook.com/...' },
];

export const AdminMediaNewsletterPage: React.FC = () => {
  const toast = useToast();
  const { refreshSiteData } = useSite();

  const [posts, setPosts] = useState<MediaPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingIdx, setEditingIdx] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<MediaPost>({
    title: '',
    platform: 'Article',
    mediaUrl: '',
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
      const { data } = await api.get('/admin/settings');
      setPosts(data.settings?.mediaPosts || []);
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
        toast.success('Cover image uploaded.');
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
    await persistPosts(next, editingIdx === 'new' ? 'Post published.' : 'Post updated.');
    setEditingIdx(null);
  };

  const handleDeletePost = async (idx: number) => {
    if (!window.confirm(`Delete post "${posts[idx].title}"?`)) return;
    await persistPosts(
      posts.filter((_, i) => i !== idx),
      'Post deleted.'
    );
  };

  const selectedPlatformMeta =
    PLATFORM_OPTIONS.find((p) => p.value === (draft.platform || 'Article')) || PLATFORM_OPTIONS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Media &amp; Newsletter</h1>
          <p className="mt-1 text-sm text-brand-slate">
            Publish official news bulletins and embed social media posts from YouTube, Instagram, TikTok, and Facebook.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft({
              title: '',
              platform: 'Article',
              mediaUrl: '',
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
          <Plus className="h-4 w-4" /> Add News / Social Post
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading media &amp; news...</div>
        ) : posts.length === 0 ? (
          <div className="p-10 text-center">
            <Newspaper className="mx-auto h-9 w-9 text-brand-slate/60" />
            <p className="mt-2 font-heading text-base font-semibold">No posts published yet</p>
            <p className="mt-1 text-xs text-brand-slate">
              Add a news article or paste a YouTube, Instagram, TikTok, or Facebook link to feature it on the Media &amp; Newsletter page.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-brand-slate-light/70">
            {posts.map((post, idx) => (
              <li key={post._id || idx} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-brand-primary-tint px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
                      {post.platform || 'Article'}
                    </span>
                    {post.category && (
                      <span className="rounded bg-brand-surface px-2 py-0.5 text-[11px] font-medium text-brand-slate">
                        {post.category}
                      </span>
                    )}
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
                  {post.mediaUrl && (
                    <a
                      href={post.mediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-brand-primary hover:underline"
                    >
                      {post.mediaUrl} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft({ platform: 'Article', mediaUrl: '', ...post });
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

      {editingIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/55 p-4">
          <form onSubmit={handleSavePost} className="max-h-[90vh] w-full max-w-xl overflow-y-auto space-y-4 rounded-lg bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-slate-light pb-3">
              <h2 className="font-heading text-lg font-bold">
                {editingIdx === 'new' ? 'Add News / Social Media Post' : 'Edit Post'}
              </h2>
              <button type="button" onClick={() => setEditingIdx(null)}>
                <X className="h-5 w-5 text-brand-slate" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Source / Platform *</label>
                <select
                  value={draft.platform || 'Article'}
                  onChange={(e) => setDraft({ ...draft, platform: e.target.value as MediaPlatform })}
                  className="input-field"
                >
                  {PLATFORM_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Publish Date</label>
                <input
                  type="date"
                  value={draft.publishedDate}
                  onChange={(e) => setDraft({ ...draft, publishedDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Headline / Title *</label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g., New Surgical Equipment Shipment Arrived"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                {draft.platform && draft.platform !== 'Article'
                  ? `${draft.platform} Post / Video URL *`
                  : 'External Link (Optional)'}
              </label>
              <input
                type="url"
                required={Boolean(draft.platform && draft.platform !== 'Article')}
                value={draft.mediaUrl || ''}
                onChange={(e) => setDraft({ ...draft, mediaUrl: e.target.value })}
                placeholder={selectedPlatformMeta.placeholder}
                className="input-field"
              />
              {draft.platform && draft.platform !== 'Article' && (
                <p className="mt-1 text-[11px] text-brand-slate">
                  Paste the full public {draft.platform} URL — it will automatically embed on the Media &amp; Newsletter page.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Category Tag</label>
              <input
                type="text"
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                placeholder="Company News, Product Demo, Exhibition, Announcement"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Short Summary / Caption</label>
              <input
                type="text"
                value={draft.summary}
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Full News Content (Optional)</label>
              <textarea
                rows={4}
                value={draft.content}
                onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold">Cover Image (Optional — for News Articles or Thumbnails)</label>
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
