import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Stethoscope,
  Microscope,
  Factory,
  GraduationCap,
  Store,
  MapPin,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { EmptyState } from '../components/ui/EmptyState';

const SECTORS = [
  {
    title: 'Hospitals & Clinics',
    description: 'Surgical instruments, medical equipment, ward essentials, and clinical disposables.',
    icon: Stethoscope,
  },
  {
    title: 'Diagnostic Centers',
    description: 'Diagnostic devices, lab reagents, and reliable consumables for daily testing.',
    icon: Microscope,
  },
  {
    title: 'Medical & Educational Institutions',
    description: 'Teaching, research, and university laboratory equipment and analytical apparatus.',
    icon: GraduationCap,
  },
  {
    title: 'Agro, Textile & Industrial Labs',
    description: 'Laboratory and industrial chemicals, testing glassware, and quality-control instrumentation.',
    icon: Factory,
  },
  {
    title: 'Commercial Retailers & Distributors',
    description: 'Wholesale medical, surgical, and scientific equipment supply across Bangladesh.',
    icon: Store,
  },
];

export const ClientsPage: React.FC = () => {
  const { settings } = useSite();
  const [activeSector, setActiveSector] = useState('All');

  const activeClients = useMemo(
    () => (settings.clients || []).filter((c) => c.isActive !== false),
    [settings.clients]
  );

  const sectorTabs = useMemo(() => {
    const unique = Array.from(new Set(activeClients.map((c) => c.sector || 'Healthcare')));
    return ['All', ...unique];
  }, [activeClients]);

  const filteredClients = useMemo(() => {
    if (activeSector === 'All') return activeClients;
    return activeClients.filter((c) => (c.sector || 'Healthcare') === activeSector);
  }, [activeClients, activeSector]);

  return (
    <div>
      {/* Corporate Banner */}
      <section className="border-b border-brand-slate-light bg-brand-primary-deep py-12 text-white sm:py-14">
        <div className="container-page max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Trusted Nationwide</p>
            <span className="font-signature text-2xl font-semibold text-brand-gold">Serving Since 1965</span>
          </div>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Our Clients</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
            For more than six decades, {settings.company.name} has proudly supplied hospitals, clinics, diagnostic centers, educational and research laboratories, agro and textile industries, and retailers across Bangladesh.
          </p>
        </div>
      </section>

      <div className="container-page space-y-12 py-12">
        {/* Sectors We Serve */}
        <section>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Clientele Coverage</p>
          <h2 className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal">Sectors We Serve</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SECTORS.map(({ title, description, icon: Icon }) => (
              <div key={title} className="card-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-primary-tint text-brand-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-heading text-base font-bold text-brand-charcoal">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-slate">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Admin-Managed Client Directory */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Institutional Network</p>
              <h2 className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal">
                Featured Organizations &amp; Partners
              </h2>
            </div>

            {sectorTabs.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {sectorTabs.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setActiveSector(sec)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeSector === sec
                        ? 'bg-brand-primary text-white'
                        : 'border border-brand-slate-light bg-white text-brand-body hover:bg-brand-primary-tint'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6">
            {filteredClients.length === 0 ? (
              <EmptyState
                icon={<Building2 className="h-6 w-6" />}
                title="Client Showcase Managed via Admin Dashboard"
                description="Institutional client profiles and logos added from the administrator dashboard will be showcased here."
                action={
                  <Link to="/contact" className="btn-primary">
                    Request Institutional Supply
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredClients.map((client, idx) => (
                  <div key={client._id || idx} className="card-surface flex flex-col p-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-brand-slate-light bg-brand-surface p-2">
                        {client.logoUrl ? (
                          <img
                            src={client.logoUrl}
                            alt={client.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <Building2 className="h-6 w-6 text-brand-primary" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="inline-block rounded bg-brand-primary-tint px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
                          {client.sector}
                        </span>
                        <h3 className="mt-1 truncate font-heading text-base font-bold text-brand-charcoal">
                          {client.name}
                        </h3>
                      </div>
                    </div>

                    {client.description && (
                      <p className="mt-3 text-xs leading-relaxed text-brand-slate">{client.description}</p>
                    )}

                    {client.location && (
                      <div className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-brand-slate">
                        <MapPin className="h-3.5 w-3.5 text-brand-gold" />
                        <span>{client.location}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Institutional Procurement CTA */}
        <section className="card-surface flex flex-col items-start justify-between gap-5 bg-brand-primary p-7 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl">
            <h2 className="font-heading text-xl font-bold sm:text-2xl">
              Procuring for a Hospital, Laboratory, or Industrial Facility?
            </h2>
            <p className="mt-1.5 text-sm text-white/85">
              Connect with our indenting and institutional supply desk for quotations, equipment sourcing, and nationwide delivery.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn-gold">
              Request Quotation <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${settings.company.phone}`}
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              <PhoneCall className="h-4 w-4" />
              {settings.company.phone}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
