import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';
import api from '../services/api';
import type { FAQItem } from '../types';
import { EmptyState } from '../components/ui/EmptyState';

export const FaqPage: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await api.get('/faqs');
        if (!active) return;
        const list: FAQItem[] = data.faqs || [];
        setFaqs(list);
        if (list.length > 0) setOpenId(list[0]._id);
      } catch {
        if (!active) return;
        setFaqs([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...Array.from(new Set(faqs.map((f) => f.category || 'General')))];

  const filtered = faqs.filter((item) => {
    const matchCat = activeCategory === 'All' || (item.category || 'General') === activeCategory;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div>
      <section className="border-b border-brand-slate-light bg-brand-primary-deep py-12 text-white">
        <div className="container-page max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Help Center</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Frequently Asked Questions</h1>
          <p className="mt-2.5 text-sm text-white/85 sm:text-base">
            Guidance on purchasing equipment, customer accounts, Bank Transfer, bKash, Cash on Delivery, and order tracking.
          </p>
        </div>
      </section>

      <div className="container-page max-w-4xl py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQ topics..."
              className="input-field pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeCategory === cat
                    ? 'bg-brand-primary text-white'
                    : 'border border-brand-slate-light bg-white text-brand-body hover:bg-brand-primary-tint'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="card-surface h-16 animate-pulse bg-slate-100" />
            ))
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<HelpCircle className="h-6 w-6" />}
              title="No matching questions found"
              description="Try a different keyword or reach out directly to our customer support team."
              action={
                <Link to="/contact" className="btn-primary">
                  Contact Support
                </Link>
              }
            />
          ) : (
            filtered.map((faq) => {
              const isOpen = openId === faq._id;
              return (
                <div key={faq._id} className="card-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq._id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-brand-surface/70"
                    aria-expanded={isOpen}
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold">
                        {faq.category || 'General'}
                      </span>
                      <h2 className="mt-0.5 font-heading text-base font-semibold text-brand-charcoal">
                        {faq.question}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-brand-primary transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-brand-slate-light/60"
                      >
                        <div className="whitespace-pre-line px-5 py-4 text-sm leading-relaxed text-brand-body">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-10 card-surface flex flex-col items-start justify-between gap-4 bg-brand-primary-tint/60 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-heading text-base font-bold text-brand-charcoal">Still have questions?</h3>
            <p className="mt-1 text-sm text-brand-slate">
              Contact our team for product inquiries, order assistance, or payment verification support.
            </p>
          </div>
          <Link to="/contact" className="btn-primary shrink-0">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
};
