import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import emailjs from '@emailjs/browser';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { splitPhoneNumbers, toTelHref } from '../utils/format';
import { BrandLogo } from '../components/ui/BrandLogo';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().min(8, 'Please enter a valid contact phone number.').max(30),
  subject: z.string().trim().min(3, 'Please enter a subject.').max(180),
  message: z.string().trim().min(10, 'Please write at least 10 characters describing your enquiry.').max(3000),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  const { settings } = useSite();
  const { company } = settings;

  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID || '';
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

    const isPlaceholder = (v: string) => !v || v.startsWith('your_');

    if (isPlaceholder(serviceId) || isPlaceholder(templateId) || isPlaceholder(publicKey)) {
      setSubmitState('error');
      setFeedback(
        `The online contact email service is awaiting EmailJS template configuration. Please contact us directly by phone at ${company.phone} or email at ${company.email}.`
      );
      return;
    }

    setSubmitState('submitting');
    setFeedback('');

    try {
      const response = await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: values.name,
          from_email: values.email,
          reply_to: values.email,
          phone: values.phone,
          subject: values.subject,
          message: values.message,
          to_name: company.name,
          to_email: company.email,
        },
        { publicKey }
      );

      if (response.status >= 200 && response.status < 300) {
        setSubmitState('success');
        setFeedback('Thank you. Your enquiry has been sent to Taj Scientific & Surgical Pvt. Ltd.');
        reset();
      } else {
        throw new Error('Email service did not confirm delivery.');
      }
    } catch (err) {
      setSubmitState('error');
      const msg = err instanceof Error ? err.message : 'Unable to send message at this time.';
      setFeedback(
        `Message could not be sent (${msg}). You can reach us directly at ${company.phone} or ${company.email}.`
      );
    }
  };

  return (
    <div>
      <section className="border-b border-brand-slate-light bg-brand-primary-deep py-12 text-white">
        <div className="container-page max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Get In Touch</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Contact Us</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base">
            Reach out to {company.name} for equipment availability, institutional quotations, order support, or business enquiries across Bangladesh.
          </p>
        </div>
      </section>

      <div className="container-page py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details Sidebar */}
          <div className="space-y-5 lg:col-span-5">
            <div className="card-surface p-6 sm:p-7">
              <div className="border-b border-brand-slate-light/70 pb-5">
                <BrandLogo heightClass="h-16 sm:h-[74px]" />
              </div>

              <ul className="mt-6 space-y-4">
                <li className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-primary-tint text-brand-primary">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-slate">Phone</p>
                    <div className="mt-0.5 flex flex-wrap gap-x-1.5 font-heading text-base font-bold text-brand-charcoal">
                      {splitPhoneNumbers(company.phone).map((num, idx, arr) => (
                        <React.Fragment key={num}>
                          <a href={toTelHref(num)} className="whitespace-nowrap hover:text-brand-primary">
                            {num}
                          </a>
                          {idx < arr.length - 1 && <span>,</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-primary-tint text-brand-primary">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-slate">Email</p>
                    <a
                      href={`mailto:${company.email}`}
                      className="mt-0.5 block break-all font-heading text-base font-bold text-brand-charcoal hover:text-brand-primary"
                    >
                      {company.email}
                    </a>
                  </div>
                </li>

                {company.address && (
                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-primary-tint text-brand-primary">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-slate">Location</p>
                      <p className="mt-0.5 text-sm font-medium text-brand-charcoal">{company.address}</p>
                    </div>
                  </li>
                )}

                {company.businessHours && (
                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-primary-tint text-brand-primary">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-slate">Business Hours</p>
                      <p className="mt-0.5 text-sm font-medium text-brand-charcoal">{company.businessHours}</p>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-brand-charcoal">Send an Enquiry</h2>
              <p className="mt-1 text-sm text-brand-slate">
                Fill out the form below with product names, model numbers, or quantities if you are requesting a quotation.
              </p>

              {submitState === 'success' && (
                <div className="mt-5 flex items-start gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <p>{feedback}</p>
                </div>
              )}

              {submitState === 'error' && (
                <div className="mt-5 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  <p>{feedback}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="Your name or organization"
                      {...register('name')}
                      className="input-field"
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      placeholder="+8801XXXXXXXXX"
                      {...register('phone')}
                      className="input-field"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="you@example.com"
                      {...register('email')}
                      className="input-field"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                      Subject <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder="Product enquiry, quotation, order help..."
                      {...register('subject')}
                      className="input-field"
                    />
                    {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Share the equipment details, required quantities, or questions..."
                    {...register('message')}
                    className="input-field resize-y"
                  />
                  {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitState === 'submitting'}
                  className="btn-primary w-full py-3 sm:w-auto sm:px-8"
                >
                  <Send className="h-4 w-4" />
                  {submitState === 'submitting' ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
