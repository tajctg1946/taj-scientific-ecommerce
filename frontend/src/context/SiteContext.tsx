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
      'Medical Consumables & Clinical Disposables',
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
    phone: '+8801737634507',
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
      title: 'Importer, Retailer, Indenter & Supplier',
      description: 'Direct importation, international indenting, retail, and wholesale supply of medical, surgical, and scientific instruments across Bangladesh.',
      icon: 'Globe2',
    },
    {
      title: 'Broad Product Variety',
      description: 'Laboratory, surgical, diagnostic, hospital, dental, safety, and consumable lines.',
      icon: 'Stethoscope',
    },
    {
      title: 'Customer Assistance',
      description: 'Direct phone and email guidance for equipment specifications and order coordination.',
      icon: 'Headset',
    },
    {
      title: 'Business Enquiries',
      description: 'Dedicated support for clinics, diagnostic centers, laboratories, and hospitals.',
      icon: 'Building2',
    },
    {
      title: 'Bangladesh-Wide Service',
      description: 'Nationwide distribution supporting buyers in Chattogram, Dhaka, and all districts.',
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
