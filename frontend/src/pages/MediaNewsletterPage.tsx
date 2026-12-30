import React, { useMemo, useState } from 'react';
import { Newspaper, Calendar, Mail, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import { EmptyState } from '../components/ui/EmptyState';
import { extractErrorMessage } from '../utils/format';

export const MediaNewsletterPage: React.FC = () => {
  const { settings } = useSite();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const posts = useMemo(
    () => (settings.mediaPosts || []).filter((p) => p.isPublished !== false),
    [settings.mediaPosts]
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus('idle');
    setFeedback('');
    try {
      const { data } = await api.post('/newsletter/subscribe', { email, name, organization });
      setStatus('success');
      setFeedback(data.message || 'Subscribed successfully.');
      setEmail('');
      setName('');
      setOrganization('');
    } catch (err) {
      setStatus('error');
      setFeedback(extractErrorMessage(err, 'Could not subscribe at this moment.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="border-b border-brand-slate-light bg-brand-primary-deep py-12 text-white sm:py-14">
        <div className="container-page max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Updates &amp; Publications</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Media &amp; Newsletter</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
            Stay informed with company announcements, new medical &amp; scientific equipment arrivals, exhibitions, and bulletins from {settings.company.name}.
          </p>
        </div>
      </section>

      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Media Posts Feed */}
          <div className="space-y-6 lg:col-span-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Newsroom</p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal">
                Latest Media &amp; Announcements
              </h2>
            </div>

            {posts.length === 0 ? (
              <EmptyState
                icon={<Newspaper className="h-6 w-6" />}
                title="No Media Posts Published Yet"
                description="Company announcements, product launches, and media highlights published from the administrator dashboard will appear here."
              />
            ) : (
              <div className="space-y-6">
                {posts.map((post, idx) => (
                  <article key={post._id || idx} className="card-surface overflow-hidden">
                    {post.imageUrl && (
                      <div className="aspect-[16/8] w-full overflow-hidden border-b border-brand-slate-light/70 bg-brand-surface">
                        <img src={post.imageUrl} alt={post.title} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="rounded bg-brand-primary-tint px-2.5 py-0.5 font-semibold text-brand-primary">
                          {post.category || 'Company News'}
                        </span>
                        {post.publishedDate && (
                          <span className="inline-flex items-center gap-1 text-brand-slate">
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
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-brand-slate">
                          {post.content}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Newsletter Subscription Sidebar */}
          <aside className="lg:col-span-4">
            <div className="card-surface sticky top-36 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-primary-tint text-brand-primary">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-heading text-xl font-bold text-brand-charcoal">
                Subscribe to Our Newsletter
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-slate">
                Receive new equipment catalogues, reagent &amp; chemical availability notices, and updates directly in your inbox.
              </p>

              {status === 'success' && (
                <div className="mt-4 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{feedback}</span>
                </div>
              )}

              {status === 'error' && (
                <div className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{feedback}</span>
                </div>
              )}

              <form onSubmit={handleSubscribe} className="mt-5 space-y-3.5">
                <div>
                  <label htmlFor="nl-name" className="mb-1 block text-xs font-semibold text-brand-charcoal">
                    Your Name
                  </label>
                  <input
                    id="nl-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="input-field py-2"
                  />
                </div>
                <div>
                  <label htmlFor="nl-org" className="mb-1 block text-xs font-semibold text-brand-charcoal">
                    Hospital / Lab / Company (Optional)
                  </label>
                  <input
                    id="nl-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Organization name"
                    className="input-field py-2"
                  />
                </div>
                <div>
                  <label htmlFor="nl-email" className="mb-1 block text-xs font-semibold text-brand-charcoal">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="nl-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field py-2"
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Subscribing...' : 'Subscribe Now'}
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
