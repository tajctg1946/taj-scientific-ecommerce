import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Linkedin, Youtube, MessageCircle } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { useSite } from '../../context/SiteContext';
import { splitPhoneNumbers, toTelHref } from '../../utils/format';

export const Footer: React.FC = () => {
  const { settings } = useSite();
  const { company, socialLinks, footer } = settings;

  const socials = [
    { key: 'facebook', label: 'Facebook', url: socialLinks.facebook, icon: Facebook },
    { key: 'instagram', label: 'Instagram', url: socialLinks.instagram, icon: Instagram },
    { key: 'linkedin', label: 'LinkedIn', url: socialLinks.linkedin, icon: Linkedin },
    { key: 'youtube', label: 'YouTube', url: socialLinks.youtube, icon: Youtube },
    { key: 'whatsapp', label: 'WhatsApp', url: socialLinks.whatsapp, icon: MessageCircle },
  ];

  return (
    <footer className="border-t border-brand-slate-light bg-brand-primary-deep text-white/85">
      <div className="container-page py-12 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Company Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-block rounded-md bg-white px-3 py-1.5 shadow-sm">
              <BrandLogo heightClass="h-14 sm:h-16" />
            </Link>
            <p className="text-sm leading-relaxed text-white/75">{footer.description || company.shortDescription}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: '/', label: 'Home' },
                { to: '/about', label: 'About Us' },
                { to: '/products', label: 'Products' },
                { to: '/media', label: 'Media & Newsletter' },
                { to: '/contact', label: 'Contact Us' },
                { to: '/faq', label: 'FAQ' },
                { to: '/account', label: 'Customer Account' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-white/75 transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Contact Information</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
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
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <a href={`mailto:${company.email}`} className="break-all hover:text-white">
                  {company.email}
                </a>
              </li>
              {company.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                  <span>{company.address}</span>
                </li>
              )}
              {company.businessHours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                  <span>{company.businessHours}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Social Media & Legal */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Connect With Us</h3>
            <p className="mt-3 text-xs leading-relaxed text-white/70">
              Official social channels managed by {company.name}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {socials.map(({ key, label, url, icon: Icon }) =>
                url ? (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-white/10 text-white transition-colors hover:border-brand-gold hover:bg-brand-gold"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ) : (
                  <span
                    key={key}
                    title={`${label} — link configurable by administrator`}
                    aria-label={`${label} (coming soon)`}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white/45"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                )
              )}
            </div>
            <div className="mt-6 space-y-1.5 text-xs text-white/70">
              <p>Currency: Bangladeshi Taka (BDT / ৳)</p>
              <p>Market: Bangladesh Nationwide</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {footer.copyrightText || `${company.name} All rights reserved.`}
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white">
              Terms of Use
            </Link>
            <Link to="/admin/login" className="text-white/50 hover:text-white">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
