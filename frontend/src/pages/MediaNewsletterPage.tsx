import React, { useMemo, useState } from 'react';
import {
  Newspaper,
  Calendar,
  ExternalLink,
  Youtube,
  Instagram,
  Facebook,
  PlayCircle,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { EmptyState } from '../components/ui/EmptyState';
import type { MediaPlatform, MediaPost } from '../types';

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    let videoId = '';
    if (parsed.hostname.includes('youtu.be')) {
      videoId = parsed.pathname.replace(/^\//, '').split('/')[0];
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

function getInstagramEmbedUrl(url: string): string | null {
  const match = url.match(/instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i);
  if (!match) return null;
  return `https://www.instagram.com/${match[1]}/${match[2]}/embed`;
}

function getTikTokEmbedUrl(url: string): string | null {
  const match = url.match(/tiktok\.com\/.*\/video\/(\d+)/i);
  if (!match) return null;
  return `https://www.tiktok.com/embed/v2/${match[1]}`;
}

function getFacebookEmbedUrl(url: string): string | null {
  if (!/facebook\.com|fb\.watch/i.test(url)) return null;
  const encoded = encodeURIComponent(url);
  if (/\/videos\/|\/reel\/|watch/i.test(url)) {
    return `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&width=560`;
  }
  return `https://www.facebook.com/plugins/post.php?href=${encoded}&show_text=true&width=500`;
}

function getPlatformBadge(platform: MediaPlatform = 'Article') {
  switch (platform) {
    case 'YouTube':
      return { label: 'YouTube', className: 'bg-red-50 text-red-700 border-red-200', icon: Youtube };
    case 'Instagram':
      return { label: 'Instagram', className: 'bg-pink-50 text-pink-700 border-pink-200', icon: Instagram };
    case 'TikTok':
      return { label: 'TikTok', className: 'bg-slate-900 text-white border-slate-800', icon: PlayCircle };
    case 'Facebook':
      return { label: 'Facebook', className: 'bg-blue-50 text-blue-700 border-blue-200', icon: Facebook };
    default:
      return { label: 'Newsletter / News', className: 'bg-brand-primary-tint text-brand-primary border-brand-primary-soft', icon: Newspaper };
  }
}

const MediaVisual: React.FC<{ post: MediaPost }> = ({ post }) => {
  const platform = post.platform || 'Article';
  const url = (post.mediaUrl || '').trim();

  if (platform === 'YouTube' && url) {
    const embed = getYouTubeEmbedUrl(url);
    if (embed) {
      return (
        <div className="aspect-video w-full overflow-hidden border-b border-brand-slate-light/70 bg-black">
          <iframe
            src={embed}
            title={post.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }
  }

  if (platform === 'Instagram' && url) {
    const embed = getInstagramEmbedUrl(url);
    if (embed) {
      return (
        <div className="w-full overflow-hidden border-b border-brand-slate-light/70 bg-brand-surface">
          <iframe
            src={embed}
            title={post.title}
            className="h-[460px] w-full border-0"
            allowFullScreen
          />
        </div>
      );
    }
  }

  if (platform === 'TikTok' && url) {
    const embed = getTikTokEmbedUrl(url);
    if (embed) {
      return (
        <div className="w-full overflow-hidden border-b border-brand-slate-light/70 bg-brand-surface">
          <iframe
            src={embed}
            title={post.title}
            className="h-[520px] w-full border-0"
            allow="encrypted-media"
            allowFullScreen
          />
        </div>
      );
    }
  }

  if (platform === 'Facebook' && url) {
    const embed = getFacebookEmbedUrl(url);
    if (embed) {
      return (
        <div className="w-full overflow-hidden border-b border-brand-slate-light/70 bg-brand-surface">
          <iframe
            src={embed}
            title={post.title}
            className="h-[380px] w-full border-0"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      );
    }
  }

  if (post.imageUrl) {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden border-b border-brand-slate-light/70 bg-brand-surface">
        <img src={post.imageUrl} alt={post.title} loading="lazy" className="h-full w-full object-cover" />
      </div>
    );
  }

  return null;
};

const FILTER_TABS: Array<{ id: 'All' | MediaPlatform; label: string }> = [
  { id: 'All', label: 'All Updates' },
  { id: 'Article', label: 'News & Bulletins' },
  { id: 'YouTube', label: 'YouTube' },
  { id: 'Instagram', label: 'Instagram' },
  { id: 'TikTok', label: 'TikTok' },
  { id: 'Facebook', label: 'Facebook' },
];

export const MediaNewsletterPage: React.FC = () => {
  const { settings } = useSite();
  const [activeFilter, setActiveFilter] = useState<'All' | MediaPlatform>('All');

  const posts = useMemo(
    () => (settings.mediaPosts || []).filter((p) => p.isPublished !== false),
    [settings.mediaPosts]
  );

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'All') return posts;
    return posts.filter((p) => (p.platform || 'Article') === activeFilter);
  }, [posts, activeFilter]);

  return (
    <div>
      {/* Header Banner */}
      <section className="border-b border-brand-slate-light bg-brand-primary-deep py-12 text-white sm:py-14">
        <div className="container-page max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Newsroom &amp; Social Media</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Media &amp; Newsletter</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
            Official bulletins, announcements, and featured media from YouTube, Instagram, TikTok, and Facebook published by {settings.company.name}.
          </p>
        </div>
      </section>

      <div className="container-page py-12">
        {/* Platform Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-slate-light pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Official Publications</p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal">
              Latest News &amp; Media Highlights
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeFilter === tab.id
                    ? 'bg-brand-primary text-white'
                    : 'border border-brand-slate-light bg-white text-brand-body hover:bg-brand-primary-tint'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Full-Width Media & News Grid */}
        <div className="mt-8">
          {filteredPosts.length === 0 ? (
            <EmptyState
              icon={<Newspaper className="h-6 w-6" />}
              title="No Media or News Published Yet"
              description={
                activeFilter === 'All'
                  ? 'News bulletins and social media posts from YouTube, Instagram, TikTok, and Facebook added in the administrator dashboard will appear here.'
                  : `No ${activeFilter} posts have been published yet.`
              }
            />
          ) : (
            <div className="grid gap-7 md:grid-cols-2">
              {filteredPosts.map((post, idx) => {
                const badge = getPlatformBadge(post.platform);
                const BadgeIcon = badge.icon;
                return (
                  <article key={post._id || idx} className="card-surface flex flex-col overflow-hidden">
                    <MediaVisual post={post} />

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2.5 py-0.5 font-semibold ${badge.className}`}
                        >
                          <BadgeIcon className="h-3.5 w-3.5" />
                          {badge.label}
                        </span>
                        {post.category && (
                          <span className="rounded bg-brand-surface px-2.5 py-0.5 font-medium text-brand-slate">
                            {post.category}
                          </span>
                        )}
                        {post.publishedDate && (
                          <span className="ml-auto inline-flex items-center gap-1 text-brand-slate">
                            <Calendar className="h-3.5 w-3.5 text-brand-gold" />
                            {post.publishedDate}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-heading text-xl font-bold text-brand-charcoal">{post.title}</h3>

                      {post.summary && (
                        <p className="mt-2 text-sm font-medium leading-relaxed text-brand-body">{post.summary}</p>
                      )}

                      {post.content && (
                        <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-brand-slate">
                          {post.content}
                        </p>
                      )}

                      {post.mediaUrl && (
                        <div className="mt-auto pt-5">
                          <a
                            href={post.mediaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary inline-flex py-2 text-xs"
                          >
                            Open on {post.platform && post.platform !== 'Article' ? post.platform : 'Source'}
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
