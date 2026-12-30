import React from 'react';
import { useSite } from '../context/SiteContext';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const { settings } = useSite();
  const { company } = settings;

  return (
    <div className="container-page max-w-4xl py-12">
      <div className="card-surface p-7 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Legal Information</p>
        <h1 className="mt-1.5 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
          {mode === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
        </h1>
        <p className="mt-2 text-xs text-brand-slate">Applies to {company.name}</p>

        {mode === 'privacy' ? (
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-brand-body">
            <section>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">1. Information We Collect</h2>
              <p className="mt-1.5">
                When you register an account, place an order, or submit an enquiry on {company.name}, we collect your name, email address, Bangladesh phone number, delivery address details, order history, and any payment verification references or receipts you voluntarily upload for Bank Transfer or bKash payments.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">2. How We Use Information</h2>
              <p className="mt-1.5">
                We use your information strictly to process and deliver your medical and scientific equipment orders, verify submitted payments, communicate order status updates, and respond to your enquiries.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">3. Security &amp; Access Control</h2>
              <p className="mt-1.5">
                Account passwords are stored using one-way cryptographic hashing. Customer order and profile data are restricted to the authenticated account holder and authorized company administrators.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">4. Contact</h2>
              <p className="mt-1.5">
                For privacy requests or questions regarding your stored information, contact {company.name} at {company.email} or {company.phone}.
              </p>
            </section>
          </div>
        ) : (
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-brand-body">
            <section>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">1. Ordering &amp; Pricing</h2>
              <p className="mt-1.5">
                All prices on {company.name} are listed in Bangladeshi Taka (BDT / ৳). Final order totals, including applicable delivery charges, are validated server-side against current inventory and pricing at the time of checkout.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">2. Payment Verification</h2>
              <p className="mt-1.5">
                Orders placed via Online Bank Transfer or manual bKash remain in &ldquo;Awaiting Verification&rdquo; status until confirmed by our administration team. Cash on Delivery orders remain &ldquo;Payment Pending&rdquo; until settled upon delivery.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">3. Delivery &amp; Cancellations</h2>
              <p className="mt-1.5">
                Delivery scheduling depends on destination district and equipment handling requirements. For order cancellations, adjustments, or institutional procurement enquiries, please contact {company.phone} or {company.email}.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
