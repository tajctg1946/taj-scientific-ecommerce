import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import type { Brand, Category, WebsiteSettings } from '../types';

const DEFAULT_SETTINGS: WebsiteSettings = {
  company: {
    name: 'Taj Scientific & Surgical Pvt. Ltd.',
    tagline: 'Medical & Scientific Equipment Importer, Retailer, Indenter & Supplier in Bangladesh',
    shortDescription:
      'Taj Scientific & Surgical Pvt. Ltd. is a trusted Importer, Retailer, Indenter & Supplier of medical, surgical, scientific, and laboratory equipment and chemicals across Bangladesh.',
    aboutIntroduction:
      "Taj Scientific & Surgical Pvt. Ltd. is one of Bangladesh's pioneering companies in the medical, surgical, scientific, and laboratory equipment industry. Established in 1965, we have built a legacy of more than six decades in importing, supplying, distributing, and retailing quality healthcare and scientific products.",
    businessBackground:
      "We proudly serve a diverse clientele, including hospitals, clinics, diagnostic centers, medical institutions, educational and research laboratories, healthcare professionals, Agro, Textile and other Industries, and commercial retailers across the country.\n\nWith a strong foundation built on experience, professional integrity, and customer trust, we remain committed to meeting the evolving needs of Bangladesh's healthcare and scientific sectors.",
    importAndDistribution:
      'As a dedicated Importer, Retailer, Indenter & Supplier, we coordinate direct importation of medical, surgical, and scientific instruments and manage wholesale, retail, indenting, and nationwide distribution across Chattogram, Dhaka, and all districts of Bangladesh—supporting single-unit clinical purchases as well as institutional procurement enquiries.',
    productSpecializations: [
      'Laboratory Equipment & Analytical Instruments',
      'Surgical Instruments & Medical Equipment',
      'Diagnostic & Lab Reagents',
      'Laboratory and Industrial Chemicals',
      'Lab Glassware & Medical Consumables',
      'Dental & Safety Equipment',
    ],
    values: [
      {
        title: 'Product Reliability',
        description: 'Focused on supplying practical, dependable medical and scientific instruments.',
      },
      {
        title: 'Transparent Operations',
        description: 'Clear BDT pricing, accurate specifications, and verifiable order handling.',
      },
      {
        title: 'Customer Assistance',
        description: 'Direct support for product enquiries, technical specifications, and delivery coordination.',
      },
    ],
    customerCommitment:
      'We assist hospitals, clinics, laboratories, and institutional buyers across Bangladesh with dependable supply coordination.',
    phone: '+880 1737 634507, +880 1796 639960',
    email: 'tajctg1946@gmail.com',
    address: '400, Andarkilla, BTA Building, Chittagong-4000, Bangladesh',
    businessHours: '8:00 AM – 10:00 PM',
  },
  hero: {
    badge: 'Importer, Retailer, Indenter & Supplier — Bangladesh',
    headline: 'Reliable Medical & Scientific Equipment for a Better Healthcare Future.',
    subheadline:
      'Taj Scientific & Surgical is one of Bangladesh’s pioneering suppliers, importers, distributors, and retailers of medical equipment, surgical instruments, laboratory equipment, and chemicals. Since 1965, the company has proudly served a distinguished clientele for over six decades, building a strong reputation for reliability, quality, and professional excellence.',
    primaryCtaLabel: 'Shop Products',
    secondaryCtaLabel: 'Contact Us',
    imageUrl: '',
  },
  whyChooseUs: [
    {
      title: 'A Legacy of Trust & Reputation',
      description:
        "With over six decades of experience in Bangladesh's medical and scientific equipment industry, we have earned the confidence of generations of customers and institutions through consistent service, integrity, and long-standing business relationships.",
      icon: 'Award',
    },
    {
      title: 'Honest Advice, Not Just Sales',
      description:
        'We believe in recommending what is right for our customers, not simply what is most profitable for us. Our goal is to understand your requirements, explain available options, and help you choose products that best suit your needs and budget.',
      icon: 'Headset',
    },
    {
      title: 'Quality Without Compromise',
      description:
        'Quality is at the heart of everything we do. We carefully consider product performance, reliability, suitability, and value when selecting products for our customers. We strive to provide dependable solutions that customers can purchase with confidence.',
      icon: 'ShieldCheck',
    },
    {
      title: 'Comprehensive Product Range & Supply',
      description:
        'From medical and home healthcare equipment to surgical instruments, laboratory apparatus, scientific equipment, and chemicals, we offer a diverse range of products through our import, wholesale, retail, and institutional supply operations.',
      icon: 'Stethoscope',
    },
    {
      title: 'Customer Satisfaction & Long-Term Relationships',
      description:
        'For us, a successful transaction is not simply a completed sale. It is a satisfied customer who leaves with confidence in their purchase and trust in our business. We value long-term relationships over short-term profits and remain committed to providing dependable assistance and professional service.',
      icon: 'HeartHandshake',
    },
    {
      title: 'Reliable Supply & Nationwide Reach',
      description:
        'With established operations in Dhaka and Chittagong, we serve individual customers, healthcare professionals, retailers, hospitals, clinics, diagnostic centers, laboratories, and institutions across Bangladesh.',
      icon: 'Truck',
    },
  ],
  ctaSection: {
    headline: 'Need Equipment Specifications or Institutional Quotations?',
    description:
      'Connect with our team at Taj Scientific & Surgical Pvt. Ltd. for product availability, business enquiries, or order assistance.',
    primaryButtonLabel: 'Contact Us',
    secondaryButtonLabel: 'Browse Catalogue',
  },
  socialLinks: {
    facebook: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    whatsapp: '',
  },
  footer: {
    description:
      'Trusted Importer, Retailer, Indenter & Supplier of medical, surgical, and scientific instruments and chemicals throughout Bangladesh.',
    copyrightText: 'Taj Scientific & Surgical Pvt. Ltd. All rights reserved.',
  },
  paymentSettings: {
    bankTransfer: {
      enabled: true,
      bankName: '',
      accountHolderName: 'Taj Scientific & Surgical Pvt. Ltd.',
      accountNumber: '',
      branch: '',
      routingNumber: '',
      instructions: '',
    },
    bkash: {
      enabled: true,
      mode: 'manual',
      resolvedMode: 'manual',
      merchantNumber: '',
      accountType: 'Merchant',
      instructions: '',
    },
    cashOnDelivery: {
      enabled: true,
      instructions: '',
    },
  },
  deliverySettings: {
    defaultCharge: 150,
    freeDeliveryThreshold: 0,
    estimatedDeliveryText: '',
    deliveryAreas: [],
    notes: '',
  },
  clients: [],
  mediaPosts: [],
};

interface SiteContextValue {
  settings: WebsiteSettings;
  categories: Category[];
  brands: Brand[];
  loading: boolean;
  refreshSiteData: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const [settingsRes, catRes, brandRes] = await Promise.all([
        api.get('/settings/public'),
        api.get('/categories'),
        api.get('/brands'),
      ]);
      if (settingsRes.data?.settings) {
        setSettings(settingsRes.data.settings);
      }
      setCategories(catRes.data?.categories || []);
      setBrands(brandRes.data?.brands || []);
    } catch {
      // Keep graceful defaults when backend is starting up
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteContext.Provider value={{ settings, categories, brands, loading, refreshSiteData }}>
      {children}
    </SiteContext.Provider>
  );
};

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
