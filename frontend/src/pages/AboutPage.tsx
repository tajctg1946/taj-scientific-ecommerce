import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Globe2, Truck, CheckCircle2, Phone, Mail, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';

function chunkByWords(sentence: string, size: number): string[] {
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size).join(' '));
  }
  return chunks;
}

interface AnimatedHeadingProps {
  text: string;
  as?: 'h1' | 'h2';
  atTop: boolean;
  requireScroll?: boolean;
  wordsPerChunk?: number;
  staggerDelay?: number;
  duration?: number;
  className?: string;
}

const AnimatedHeading: React.FC<AnimatedHeadingProps> = ({
  text,
  as = 'h2',
  atTop,
  requireScroll = true,
  wordsPerChunk = 2,
  staggerDelay = 0.22,
  duration = 0.48,
  className = '',
}) => {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const isInView = useInView(ref, { amount: 0.35 });
  const chunks = useMemo(() => chunkByWords(text, wordsPerChunk), [text, wordsPerChunk]);
  const shouldShow = requireScroll ? !atTop && isInView : isInView;

  const content = chunks.map((chunk, idx) => (
    <motion.span
      key={`${text}-${idx}`}
      initial={{ opacity: 0, y: 12 }}
      animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{
        delay: shouldShow ? idx * staggerDelay : 0,
        duration: shouldShow ? duration : 0.2,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="inline-block mr-[0.28em]"
    >
      {chunk}
    </motion.span>
  ));

  if (as === 'h1') {
    return (
      <h1 ref={ref} className={className}>
        {content}
      </h1>
    );
  }

  return (
    <h2 ref={ref} className={className}>
      {content}
    </h2>
  );
};

export const AboutPage: React.FC = () => {
  const { settings } = useSite();
  const { company } = settings;
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      setAtTop((window.scrollY || 0) <= 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div>
      {/* Corporate Header */}
      <section className="border-b border-brand-slate-light bg-brand-primary-deep py-14 text-white">
        <div className="container-page max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Company Profile</p>
            <span className="font-signature text-2xl font-semibold text-brand-gold">Serving Since 1965</span>
          </div>
          <AnimatedHeading
            as="h1"
            text={company.name}
            atTop={atTop}
            requireScroll={false}
            wordsPerChunk={2}
            className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl"
          />
          <p className="mt-3 text-base leading-relaxed text-white/85">{company.tagline}</p>
        </div>
      </section>

      <div className="container-page space-y-12 py-12 lg:py-16">
        {/* Introduction & Business Background */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <AnimatedHeading
              text="Who We Are"
              atTop={atTop}
              requireScroll={false}
              wordsPerChunk={1}
              staggerDelay={0.28}
              duration={0.6}
              className="font-heading text-2xl font-bold text-brand-charcoal"
            />
            <p className="whitespace-pre-line text-base leading-relaxed text-brand-body">
              {company.aboutIntroduction}
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-brand-slate">
              {company.businessBackground}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="card-surface space-y-4 bg-brand-primary-tint/50 p-6">
              <div className="flex items-start gap-3">
                <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" />
                <div>
                  <h3 className="font-heading text-sm font-bold text-brand-charcoal">
                    Importer, Retailer, Indenter &amp; Supplier
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-slate">
                    Medical, Surgical, Scientific instruments and Chemicals sourced from the best selected manufacturing partner and supplier nationwide and globally.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" />
                <div>
                  <h3 className="font-heading text-sm font-bold text-brand-charcoal">Bangladesh Distribution</h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-slate">
                    Serving hospitals, diagnostic centers, laboratories, clinics, and institutional buyers nationwide.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold" />
                <div>
                  <h3 className="font-heading text-sm font-bold text-brand-charcoal">Transparent Procurement</h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-slate">
                    Clear BDT (৳) pricing, flexible payment workflows, and direct communication with our team.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Operations — Importer, Retailer, Indenter & Supplier */}
        <section className="card-surface p-7 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Operations</p>
          <AnimatedHeading
            text="Importer, Retailer, Indenter & Supplier"
            atTop={atTop}
            wordsPerChunk={2}
            className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal"
          />
          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-brand-body">{company.importAndDistribution}</p>

          {company.productSpecializations && company.productSpecializations.length > 0 && (
            <div className="mt-6">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-brand-primary">
                Product Specializations
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {company.productSpecializations.map((spec, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-md border border-brand-slate-light/80 bg-brand-surface px-4 py-3 text-sm font-medium text-brand-charcoal"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-primary" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Company Values */}
        {company.values && company.values.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Our Principles</p>
            <AnimatedHeading
              text="Company Values"
              atTop={atTop}
              wordsPerChunk={1}
              staggerDelay={0.3}
              duration={0.62}
              className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal"
            />
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {company.values.map((val, idx) => (
                <div key={idx} className="card-surface p-6">
                  <div className="text-xs font-bold text-brand-gold">0{idx + 1}</div>
                  <h3 className="mt-2 font-heading text-lg font-bold text-brand-charcoal">{val.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-slate">{val.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Commitment & Contact */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface p-7 lg:col-span-7">
            <AnimatedHeading
              text="Commitment to Customers"
              atTop={atTop}
              wordsPerChunk={2}
              className="font-heading text-xl font-bold text-brand-charcoal"
            />
            <p className="mt-3 text-sm leading-relaxed text-brand-body">{company.customerCommitment}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">
                Explore Equipment Catalogue <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-secondary">
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="card-surface bg-brand-primary-deep p-7 text-white lg:col-span-5">
            <AnimatedHeading
              text="Direct Contact"
              atTop={atTop}
              wordsPerChunk={1}
              staggerDelay={0.3}
              duration={0.62}
              className="font-heading text-lg font-bold text-white"
            />
            <ul className="mt-4 space-y-3 text-sm text-white/85">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-brand-gold" />
                <a href={`tel:${company.phone}`} className="hover:text-white">
                  {company.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-brand-gold" />
                <a href={`mailto:${company.email}`} className="hover:text-white">
                  {company.email}
                </a>
              </li>
              {company.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                  <span>{company.address}</span>
                </li>
              )}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
