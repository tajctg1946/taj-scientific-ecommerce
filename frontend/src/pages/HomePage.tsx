import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PhoneCall,
  Globe2,
  Stethoscope,
  Headset,
  Building2,
  Truck,
  ShieldCheck,
  Microscope,
  Layers,
  Tag,
  Award,
  HeartHandshake,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { CategoryCardSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ScrollFadeHeading, chunkByWords } from '../components/ui/ScrollFadeHeading';
import { HeroMedicalCanvas } from '../components/hero/HeroMedicalCanvas';
import { getPrimaryPhone, toTelHref } from '../utils/format';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe2,
  Stethoscope,
  Headset,
  Building2,
  Truck,
  ShieldCheck,
  Microscope,
  Award,
  HeartHandshake,
};

export const HomePage: React.FC = () => {
  const { settings, categories, brands, loading: siteLoading } = useSite();
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [atTop, setAtTop] = useState(true);
  const categoryTrackRef = useRef<HTMLDivElement | null>(null);
  const categoryPausedRef = useRef(false);
  const categoryDirectionRef = useRef<1 | -1>(1); // 1 = right-to-left (←), -1 = left-to-right (→)
  const categoryNudgeRemainingRef = useRef(0);
  const categoryScrollPosRef = useRef<number | null>(null);
  const [categoryDirection, setCategoryDirection] = useState<'rtl' | 'ltr'>('rtl');

  const activeClients = useMemo(
    () => (settings.clients || []).filter((c) => c.isActive !== false),
    [settings.clients]
  );

  // Repeat live items enough times so one half always fills widescreen monitors seamlessly
  const clientStripHalf = useMemo(() => {
    if (activeClients.length === 0) return [];
    const repeatCount = Math.max(1, Math.ceil(8 / activeClients.length));
    return Array.from({ length: repeatCount }).flatMap(() => activeClients);
  }, [activeClients]);

  const brandStripHalf = useMemo(() => {
    if (brands.length === 0) return [];
    const repeatCount = Math.max(1, Math.ceil(8 / brands.length));
    return Array.from({ length: repeatCount }).flatMap(() => brands);
  }, [brands]);

  // Smooth horizontal auto-scroll + click-nudge for real MongoDB categories (supports both directions seamlessly)
  useEffect(() => {
    if (categories.length <= 1) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const el = categoryTrackRef.current;
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      if (el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          if (categoryScrollPosRef.current === null) {
            categoryScrollPosRef.current = el.scrollLeft;
          } else if (categoryPausedRef.current && Math.abs(categoryNudgeRemainingRef.current) < 0.5) {
            // Respect manual touch/trackpad scrolling while paused
            categoryScrollPosRef.current = el.scrollLeft;
          }

          let delta = 0;

          // Smooth eased click nudge (runs immediately inside rAF so browser never cancels it)
          if (Math.abs(categoryNudgeRemainingRef.current) >= 0.5) {
            const stepNudge = categoryNudgeRemainingRef.current * Math.min(1, (dt / 1000) * 10);
            categoryNudgeRemainingRef.current -= stepNudge;
            delta += stepNudge;
          } else if (categoryNudgeRemainingRef.current !== 0) {
            delta += categoryNudgeRemainingRef.current;
            categoryNudgeRemainingRef.current = 0;
          }

          // Continuous smooth glide in the active direction (pauses on card hover/touch)
          if (!categoryPausedRef.current) {
            delta += categoryDirectionRef.current * ((dt * 45) / 1000);
          }

          if (delta !== 0) {
            let nextScroll = categoryScrollPosRef.current + delta;
            while (nextScroll >= halfWidth) nextScroll -= halfWidth;
            while (nextScroll < 0) nextScroll += halfWidth;
            categoryScrollPosRef.current = nextScroll;
            el.scrollLeft = nextScroll;
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [categories.length]);

  const handleCategoryDirectionClick = (dir: 'rtl' | 'ltr') => {
    const sign: 1 | -1 = dir === 'rtl' ? 1 : -1;
    setCategoryDirection(dir);
    categoryDirectionRef.current = sign;
    // Left button (<) moves cards right-to-left (scrollLeft increases);
    // Right button (>) moves cards left-to-right (scrollLeft decreases).
    categoryNudgeRemainingRef.current += sign * 300;
  };

  useEffect(() => {
    const onScroll = () => {
      setAtTop((window.scrollY || 0) <= 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const heroHeadlines = useMemo(() => {
    const primary =
      settings.hero.headline ||
      'Reliable Medical & Scientific Equipment for a Better Healthcare Future.';
    return [
      primary,
      'Trusted Importer, Retailer, Indenter & Supplier Across Bangladesh.',
      'Precision Surgical, Diagnostic & Scientific Instruments Built for Care.',
    ];
  }, [settings.hero.headline]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % heroHeadlines.length);
    }, 5200);
    return () => window.clearInterval(interval);
  }, [heroHeadlines.length]);

  const activeHeadlineChunks = useMemo(
    () => chunkByWords(heroHeadlines[headlineIndex] || heroHeadlines[0], 3),
    [heroHeadlines, headlineIndex]
  );

  return (
    <div>
      {/* A. Corporate Hero Section — Warm Heritage Gold Outlined Motion Box with Mirrored Diagonal Gradient */}
      <section className="border-b border-brand-slate-light bg-white py-6 sm:py-8 lg:py-10">
        <div className="container-page">
          <div
            style={{
              background:
                'linear-gradient(135deg, #FFFDF5 0%, #FBF3DC 24%, #E8C984 50%, #FBF3DC 76%, #FFFDF5 100%)',
            }}
            className="relative overflow-hidden rounded-xl border-2 border-brand-gold/80 px-6 py-10 shadow-card sm:px-10 sm:py-14 lg:px-12 lg:py-16"
          >
            {/* 20 Detailed Warm Heritage Gold Medical & Surgical Instruments Bouncing Inside the Outline */}
            <HeroMedicalCanvas />

            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7"
            >
              {/* Classic Heritage Slogan Signature Lockup */}
              <div className="inline-flex items-center gap-2.5 text-brand-gold-dark">
                <span className="h-px w-6 bg-brand-gold/60" aria-hidden="true" />
                <span className="font-signature text-2xl font-bold leading-none tracking-normal sm:text-[1.75rem]">
                  Serving Since 1965
                </span>
                <span className="h-px w-6 bg-brand-gold/60" aria-hidden="true" />
              </div>

              <div className="mt-5 flex min-h-[116px] items-center sm:min-h-[136px] lg:min-h-[156px]">
                <AnimatePresence mode="wait">
                  <motion.h1
                    key={headlineIndex}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="font-heading text-3xl font-extrabold leading-[1.16] text-brand-charcoal sm:text-4xl lg:text-[2.75rem]"
                  >
                    {activeHeadlineChunks.map((chunk, idx) => (
                      <motion.span
                        key={`${headlineIndex}-${idx}`}
                        variants={{
                          hidden: { opacity: 0, y: 10 },
                          visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                              delay: idx * 0.24,
                              duration: 0.45,
                              ease: [0.22, 1, 0.36, 1],
                            },
                          },
                          exit: {
                            opacity: 0,
                            y: -8,
                            transition: {
                              delay: idx * 0.16,
                              duration: 0.32,
                              ease: [0.4, 0, 1, 1],
                            },
                          },
                        }}
                        className="inline-block mr-[0.28em]"
                      >
                        {chunk}
                      </motion.span>
                    ))}
                  </motion.h1>
                </AnimatePresence>
              </div>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
                {settings.hero.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/products" className="btn-primary px-8 py-4 text-sm sm:text-[15px]">
                  {settings.hero.primaryCtaLabel || 'Shop Products'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/contact" className="btn-secondary px-8 py-4 text-sm sm:text-[15px]">
                  <PhoneCall className="h-4 w-4 text-brand-primary" />
                  {settings.hero.secondaryCtaLabel || 'Contact Us'}
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-brand-slate-light/80 pt-6 text-xs text-brand-slate">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 text-brand-primary" />
                  <span>Importer, Retailer, Indenter &amp; Supplier</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-brand-primary" />
                  <span>Nationwide Distribution in Bangladesh</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-gold" />
                  <span>BDT (৳) Transparent Pricing</span>
                </div>
              </div>
            </motion.div>

            {/* Hero Visual Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-xl border border-brand-slate-light bg-brand-primary-deep shadow-card">
                {settings.hero.imageUrl ? (
                  <img
                    src={settings.hero.imageUrl}
                    alt="Taj Scientific & Surgical medical and laboratory equipment"
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="relative flex min-h-[340px] flex-col justify-between bg-gradient-to-br from-brand-primary-deep via-brand-primary to-[#144B59] p-8 text-white sm:p-9 lg:p-10">
                    <div className="flex items-center justify-between gap-4">
                      <span className="rounded-md border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/90">
                        {settings.company.name}
                      </span>
                      <Microscope className="h-6 w-6 shrink-0 text-brand-gold" />
                    </div>

                    <div className="my-auto py-7">
                      <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
                        Supply Scope
                      </p>
                      <h2 className="mt-2.5 font-heading text-xl font-bold leading-snug text-white sm:text-2xl">
                        Medical, Scientific &amp; Surgical Instrumentation
                      </h2>
                      <div className="mt-6 grid grid-cols-1 gap-3.5 text-xs text-white/90 sm:grid-cols-2 sm:gap-4">
                        {[
                          'Medical Equipment',
                          'Surgical & Healthcare',
                          'Scientific Equipment',
                          'Chemicals',
                        ].map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-2.5 rounded-md border border-white/20 bg-white/10 px-4 py-3.5 sm:px-5 sm:py-4"
                          >
                            <span className="h-2 w-2 shrink-0 rounded-full bg-brand-gold" />
                            <span className="font-medium leading-snug">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/15 pt-4 text-xs text-white/80">
                      <span>Direct Enquiries: {settings.company.phone}</span>
                      <span className="font-semibold text-white">Bangladesh</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* B. Company Introduction */}
      <section className="border-b border-brand-slate-light/70 bg-brand-surface py-14">
        <div className="container-page">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Corporate Overview</p>
              <ScrollFadeHeading
                text={settings.company.name}
                atTop={atTop}
                className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl"
              />
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={!atTop ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
                transition={{ duration: 0.45, delay: !atTop ? 0.25 : 0 }}
                style={{ originX: 0 }}
                className="mt-3 h-1 w-14 rounded bg-brand-primary"
              />
              <p className="mt-3 font-signature text-2xl font-semibold text-brand-gold-dark">
                Serving Since 1965
              </p>
            </div>
            <div className="space-y-4 lg:col-span-7">
              <p className="text-base leading-relaxed text-brand-body">{settings.company.shortDescription}</p>
              <p className="text-sm leading-relaxed text-brand-slate">{settings.company.importAndDistribution}</p>
              <div className="pt-1">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primary-dark"
                >
                  Learn more about our company
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Featured Categories */}
      <section className="py-14 lg:py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Product Catalogue</p>
              <ScrollFadeHeading
                text="Browse by Category"
                atTop={atTop}
                wordsPerChunk={1}
                staggerDelay={0.32}
                duration={0.65}
                className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl"
              />
            </div>
            <div className="flex items-center gap-3">
              {categories.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCategoryDirectionClick('rtl')}
                    aria-label="Move categories right to left"
                    title="Move right to left"
                    className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                      categoryDirection === 'rtl'
                        ? 'border-brand-primary bg-brand-primary-tint text-brand-primary'
                        : 'border-brand-slate-light bg-white text-brand-charcoal hover:border-brand-primary hover:text-brand-primary'
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCategoryDirectionClick('ltr')}
                    aria-label="Move categories left to right"
                    title="Move left to right"
                    className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                      categoryDirection === 'ltr'
                        ? 'border-brand-primary bg-brand-primary-tint text-brand-primary'
                        : 'border-brand-slate-light bg-white text-brand-charcoal hover:border-brand-primary hover:text-brand-primary'
                    }`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primary-dark"
              >
                View All Categories <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-8">
            {siteLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <CategoryCardSkeleton key={idx} />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <EmptyState
                icon={<Layers className="h-6 w-6" />}
                title="Categories Coming Soon"
                description="Product categories configured in the administrator dashboard will appear here automatically."
              />
            ) : (
              <div
                ref={categoryTrackRef}
                onMouseEnter={() => {
                  categoryPausedRef.current = true;
                }}
                onMouseLeave={() => {
                  categoryPausedRef.current = false;
                }}
                onTouchStart={() => {
                  categoryPausedRef.current = true;
                }}
                onTouchEnd={() => {
                  categoryPausedRef.current = false;
                }}
                className="no-scrollbar flex gap-5 overflow-x-auto pb-2"
              >
                {(categories.length > 1 ? [...categories, ...categories] : categories).map((cat, idx) => (
                  <Link
                    key={`${cat._id}-${idx}`}
                    to={`/products?category=${encodeURIComponent(cat.slug)}`}
                    className="group card-surface flex w-[255px] shrink-0 flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:border-brand-primary/40 hover:shadow-card-hover sm:w-[275px]"
                  >
                    <div className="relative h-36 w-full overflow-hidden border-b border-brand-slate-light/60 bg-brand-primary-tint/60">
                      {cat.image?.url ? (
                        <img
                          src={cat.image.url}
                          alt={cat.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-brand-primary/45">
                          <Layers className="h-10 w-10 stroke-[1.5]" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-heading text-base font-bold text-brand-charcoal transition-colors group-hover:text-brand-primary">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-brand-slate">
                          {cat.description}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-3 text-xs font-medium text-brand-primary">
                        <span>{cat.productCount ?? 0} product(s)</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* D. Our Clients Logo Strip (Plain White Background, Left-to-Right Motion) */}
      <section className="border-y border-brand-slate-light/70 bg-white py-14 lg:py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Trusted Nationwide</p>
              <ScrollFadeHeading
                text="Our Clients"
                atTop={atTop}
                wordsPerChunk={1}
                staggerDelay={0.32}
                duration={0.65}
                className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl"
              />
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primary-dark"
            >
              Become a partner <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8">
          {activeClients.length === 0 ? (
            <div className="container-page">
              <EmptyState
                icon={<Building2 className="h-6 w-6" />}
                title="Client Logos Managed via Admin Dashboard"
                description="Client logos uploaded to Cloudinary from the administrator dashboard will glide across this plain white showcase automatically."
              />
            </div>
          ) : (
            <div className="marquee-wrap relative overflow-hidden bg-white py-6">
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-white to-transparent sm:w-24"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-white to-transparent sm:w-24"
                aria-hidden="true"
              />
              <div className="animate-marquee-ltr items-center">
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    aria-hidden={dupIdx === 1}
                    className="flex shrink-0 items-center gap-14 pr-14 sm:gap-20 sm:pr-20"
                  >
                    {clientStripHalf.map((client, idx) => (
                      <div
                        key={`${client._id || client.name}-${dupIdx}-${idx}`}
                        title={client.name}
                        className="flex h-16 shrink-0 items-center justify-center bg-white sm:h-20"
                      >
                        {client.logoUrl ? (
                          <img
                            src={client.logoUrl}
                            alt={client.name}
                            loading="lazy"
                            className="max-h-14 w-auto max-w-[190px] object-contain transition-transform duration-200 hover:scale-105 sm:max-h-16 sm:max-w-[220px]"
                          />
                        ) : (
                          <span className="whitespace-nowrap font-heading text-lg font-bold tracking-tight text-brand-primary">
                            {client.name}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* E. Our Brands Logo Strip (Plain White Background, Left-to-Right Motion) */}
      <section className="border-b border-brand-slate-light/70 bg-white py-14 lg:py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Manufacturers &amp; Lines</p>
              <ScrollFadeHeading
                text="Our Brands"
                atTop={atTop}
                wordsPerChunk={1}
                staggerDelay={0.32}
                duration={0.65}
                className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl"
              />
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primary-dark"
            >
              Filter by brand <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8">
          {brands.length === 0 ? (
            <div className="container-page">
              <EmptyState
                icon={<Tag className="h-6 w-6" />}
                title="Brands Managed via Admin Dashboard"
                description="Equipment brand logos uploaded to Cloudinary from the administrator dashboard will glide across this showcase and link directly to their products."
              />
            </div>
          ) : (
            <div className="marquee-wrap relative overflow-hidden bg-white py-6">
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-white to-transparent sm:w-24"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-white to-transparent sm:w-24"
                aria-hidden="true"
              />
              <div className="animate-marquee-ltr items-center">
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    aria-hidden={dupIdx === 1}
                    className="flex shrink-0 items-center gap-14 pr-14 sm:gap-20 sm:pr-20"
                  >
                    {brandStripHalf.map((brand, idx) => (
                      <Link
                        key={`${brand._id}-${dupIdx}-${idx}`}
                        to={`/products?brand=${encodeURIComponent(brand.slug)}`}
                        title={`View ${brand.name} products`}
                        className="flex h-16 shrink-0 items-center justify-center bg-white sm:h-20"
                      >
                        {brand.logo?.url ? (
                          <img
                            src={brand.logo.url}
                            alt={brand.name}
                            loading="lazy"
                            className="max-h-14 w-auto max-w-[190px] object-contain transition-transform duration-200 hover:scale-105 sm:max-h-16 sm:max-w-[220px]"
                          />
                        ) : (
                          <span className="whitespace-nowrap font-heading text-lg font-bold tracking-tight text-brand-primary hover:text-brand-primary-dark">
                            {brand.name}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* F. Why Choose Us */}
      <section className="border-t border-brand-slate-light/70 bg-white py-14 lg:py-16">
        <div className="container-page">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Our Business Strengths</p>
            <ScrollFadeHeading
              text="Why Choose Taj Scientific & Surgical?"
              atTop={atTop}
              className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl"
            />
            <p className="mt-2 font-heading text-base font-semibold text-brand-primary sm:text-lg">
              More Than Six Decades of Trust, Quality &amp; Commitment
            </p>
            <p className="mt-3 text-sm leading-relaxed text-brand-body">
              Since 1965, we have built our reputation on more than just supplying products. We believe in earning our customers&apos; trust through honest advice, transparent business practices, dependable products, and lasting relationships.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-brand-slate">
              Whether you are purchasing a single medical device or sourcing equipment for an entire institution, our priority is to help you make the right choice with confidence.
            </p>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {settings.whyChooseUs.map((item, idx) => {
              const Icon = ICON_MAP[item.icon || 'ShieldCheck'] || ShieldCheck;
              return (
                <div key={`${item.title}-${idx}`} className="card-surface flex flex-col p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-primary-tint text-brand-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-heading text-xs font-bold tracking-wider text-brand-gold">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-brand-charcoal">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-slate">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. Call-to-Action Section */}
      <section className="bg-brand-primary py-14 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Product &amp; Business Enquiries</p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
              {settings.ctaSection.headline}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base">
              {settings.ctaSection.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/contact" className="btn-gold px-6 py-3">
              {settings.ctaSection.primaryButtonLabel || 'Contact Us'}
            </Link>
            <a
              href={toTelHref(getPrimaryPhone(settings.company.phone))}
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>{settings.company.phone}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
