import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe2, Truck, CheckCircle2, Phone, Mail, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { ScrollFadeHeading } from '../components/ui/ScrollFadeHeading';
import { splitPhoneNumbers, toTelHref } from '../utils/format';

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
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Company Profile</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">{company.name}</h1>
          <p className="mt-3 text-base leading-relaxed text-white/85">{company.tagline}</p>
        </div>
      </section>

      <div className="container-page space-y-12 py-12 lg:py-16">
        {/* Introduction & Business Background */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <ScrollFadeHeading
              text="Who We Are"
              wordsPerChunk={1}
              staggerDelay={0.28}
              duration={0.55}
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
          <ScrollFadeHeading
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
            <ScrollFadeHeading
              text="Company Values"
              atTop={atTop}
              wordsPerChunk={1}
              staggerDelay={0.3}
              duration={0.6}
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
            <ScrollFadeHeading
              text="Commitment to Customers"
              atTop={atTop}
              wordsPerChunk={1}
              staggerDelay={0.3}
              duration={0.6}
              className="font-heading text-xl font-bold text-brand-charcoal"
            />
            <p className="mt-3 text-sm leading-relaxed text-brand-body">{company.customerCommitment}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">
                Explore Product Catalogue <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-secondary">
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="card-surface bg-brand-primary-deep p-7 text-white lg:col-span-5">
            <h2 className="font-heading text-lg font-bold text-white">Direct Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <div className="flex flex-wrap gap-x-1">
                  {splitPhoneNumbers(company.phone).map((num, idx, arr) => (
                    <React.Fragment key={num}>
                      <a href={toTelHref(num)} className="whitespace-nowrap hover:text-white">
                        {num}
                      </a>
                      {idx < arr.length - 1 && <span>,</span>}
                    </React.Fragment>
                  ))}
                </div>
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
