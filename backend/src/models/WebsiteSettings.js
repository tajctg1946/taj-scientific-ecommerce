import mongoose from 'mongoose';

const whyChooseUsItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 450 },
    icon: { type: String, trim: true, default: 'ShieldCheck', maxlength: 50 },
  },
  { _id: false }
);

const companyValueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 450 },
  },
  { _id: false }
);

const deliveryAreaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    charge: { type: Number, required: true, min: 0 },
    estimatedDays: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const clientEntrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    sector: { type: String, trim: true, default: 'Hospital & Healthcare', maxlength: 100 },
    location: { type: String, trim: true, default: 'Bangladesh', maxlength: 120 },
    description: { type: String, trim: true, default: '', maxlength: 400 },
    logoUrl: { type: String, trim: true, default: '' },
    logoPublicId: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const mediaPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 220 },
    platform: {
      type: String,
      enum: ['Article', 'YouTube', 'Instagram', 'TikTok', 'Facebook'],
      default: 'Article',
    },
    mediaUrl: { type: String, trim: true, default: '', maxlength: 600 },
    category: { type: String, trim: true, default: 'Company News', maxlength: 80 },
    publishedDate: { type: String, trim: true, default: '' },
    summary: { type: String, trim: true, default: '', maxlength: 500 },
    content: { type: String, trim: true, default: '', maxlength: 5000 },
    imageUrl: { type: String, trim: true, default: '' },
    imagePublicId: { type: String, trim: true, default: '' },
    isPublished: { type: Boolean, default: true },
  },
  { _id: true }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'main',
    },
    company: {
      name: { type: String, trim: true, default: 'Taj Scientific & Surgical Pvt. Ltd.' },
      tagline: {
        type: String,
        trim: true,
        default: 'Medical & Scientific Equipment Importer, Retailer, Indenter & Supplier in Bangladesh',
      },
      shortDescription: {
        type: String,
        trim: true,
        default:
          'Taj Scientific & Surgical Pvt. Ltd. is a trusted Importer, Retailer, Indenter & Supplier of medical, surgical, scientific, and laboratory equipment and chemicals across Bangladesh.',
      },
      aboutIntroduction: {
        type: String,
        trim: true,
        default:
          "Taj Scientific & Surgical Pvt. Ltd. is one of Bangladesh's pioneering companies in the medical, surgical, scientific, and laboratory equipment industry. Established in 1965, we have built a legacy of more than six decades in importing, supplying, distributing, and retailing quality healthcare and scientific products.",
      },
      businessBackground: {
        type: String,
        trim: true,
        default:
          "We proudly serve a diverse clientele, including hospitals, clinics, diagnostic centers, medical institutions, educational and research laboratories, healthcare professionals, Agro, Textile and other Industries, and commercial retailers across the country.\n\nWith a strong foundation built on experience, professional integrity, and customer trust, we remain committed to meeting the evolving needs of Bangladesh's healthcare and scientific sectors.",
      },
      importAndDistribution: {
        type: String,
        trim: true,
        default:
          'As a dedicated Importer, Retailer, Indenter & Supplier, we coordinate direct importation of medical, surgical, and scientific instruments and manage wholesale, retail, indenting, and nationwide distribution across Chattogram, Dhaka, and all districts of Bangladesh—supporting single-unit clinical purchases as well as institutional procurement enquiries.',
      },
      productSpecializations: {
        type: [String],
        default: [
          'Laboratory Equipment & Analytical Instruments',
          'Surgical Instruments & Medical Equipment',
          'Diagnostic & Lab Reagents',
          'Laboratory and Industrial Chemicals',
          'Lab Glassware & Medical Consumables',
          'Dental & Safety Equipment',
        ],
      },
      values: {
        type: [companyValueSchema],
        default: [
          {
            title: 'Product Reliability',
            description: 'Focused on sourcing practical, durable medical and scientific instruments suitable for everyday clinical and laboratory work.',
          },
          {
            title: 'Transparent Business Practices',
            description: 'Clear pricing in Bangladeshi Taka (BDT), honest product specifications, and verifiable order and payment workflows.',
          },
          {
            title: 'Responsive Customer Support',
            description: 'Direct assistance for product selection, technical specifications, institutional quotations, and delivery coordination.',
          },
        ],
      },
      customerCommitment: {
        type: String,
        trim: true,
        default:
          'We are committed to assisting healthcare providers, laboratory professionals, and institutional buyers with clear product information, dependable supply coordination, and accessible communication across Bangladesh.',
      },
      phone: { type: String, trim: true, default: '+880 1737 634507, +880 1796 639960' },
      email: { type: String, trim: true, default: 'tajctg1946@gmail.com' },
      address: { type: String, trim: true, default: '400, Andarkilla, BTA Building, Chittagong-4000, Bangladesh' },
      businessHours: { type: String, trim: true, default: '8:00 AM – 10:00 PM' },
    },
    hero: {
      badge: { type: String, trim: true, default: 'Importer, Retailer, Indenter & Supplier — Bangladesh' },
      headline: {
        type: String,
        trim: true,
        default: 'Reliable Medical & Scientific Equipment for a Better Healthcare Future.',
      },
      subheadline: {
        type: String,
        trim: true,
        default:
          'Taj Scientific & Surgical is one of Bangladesh’s pioneering suppliers, importers, distributors, and retailers of medical equipment, surgical instruments, laboratory equipment, and chemicals. Since 1965, the company has proudly served a distinguished clientele for over six decades, building a strong reputation for reliability, quality, and professional excellence.',
      },
      primaryCtaLabel: { type: String, trim: true, default: 'Shop Products' },
      secondaryCtaLabel: { type: String, trim: true, default: 'Contact Us' },
      imageUrl: { type: String, trim: true, default: '' },
      imagePublicId: { type: String, trim: true, default: '' },
    },
    whyChooseUs: {
      type: [whyChooseUsItemSchema],
      default: [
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
    },
    ctaSection: {
      headline: {
        type: String,
        trim: true,
        default: 'Need Equipment Specifications or Institutional Quotations?',
      },
      description: {
        type: String,
        trim: true,
        default:
          'Connect with our team at Taj Scientific & Surgical Pvt. Ltd. for product availability, bulk procurement enquiries, or technical assistance.',
      },
      primaryButtonLabel: { type: String, trim: true, default: 'Send an Enquiry' },
      secondaryButtonLabel: { type: String, trim: true, default: 'Browse Catalogue' },
    },
    socialLinks: {
      facebook: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      whatsapp: { type: String, trim: true, default: '' },
    },
    footer: {
      description: {
        type: String,
        trim: true,
        default:
          'Trusted Importer, Retailer, Indenter & Supplier of medical, surgical, and scientific instruments and chemicals throughout Bangladesh.',
      },
      copyrightText: {
        type: String,
        trim: true,
        default: 'Taj Scientific & Surgical Pvt. Ltd. All rights reserved.',
      },
    },
    paymentSettings: {
      bankTransfer: {
        enabled: { type: Boolean, default: true },
        bankName: { type: String, trim: true, default: '' },
        accountHolderName: { type: String, trim: true, default: 'Taj Scientific & Surgical Pvt. Ltd.' },
        accountNumber: { type: String, trim: true, default: '' },
        branch: { type: String, trim: true, default: '' },
        routingNumber: { type: String, trim: true, default: '' },
        instructions: {
          type: String,
          trim: true,
          default:
            'Transfer the exact order total in BDT to our corporate bank account and submit your transaction reference, payment date, amount, and receipt screenshot. Orders are verified manually by our accounts team.',
        },
      },
      bkash: {
        enabled: { type: Boolean, default: true },
        mode: { type: String, enum: ['manual', 'gateway'], default: 'manual' },
        merchantNumber: { type: String, trim: true, default: '' },
        accountType: { type: String, enum: ['Merchant', 'Personal'], default: 'Merchant' },
        instructions: {
          type: String,
          trim: true,
          default:
            'Complete your bKash payment to the number shown below, then enter your sender number and bKash Transaction ID (TrxID). Your payment will be verified by our team before order confirmation.',
        },
      },
      cashOnDelivery: {
        enabled: { type: Boolean, default: true },
        instructions: {
          type: String,
          trim: true,
          default:
            'Pay in Bangladeshi Taka (BDT) upon receiving your order. Payment status remains Payment Pending until collected upon delivery.',
        },
      },
    },
    deliverySettings: {
      defaultCharge: { type: Number, min: 0, default: 150 },
      freeDeliveryThreshold: { type: Number, min: 0, default: 0 },
      estimatedDeliveryText: {
        type: String,
        trim: true,
        default: 'Delivery timelines depend on destination district and equipment handling requirements; our team confirms scheduling after order verification.',
      },
      deliveryAreas: {
        type: [deliveryAreaSchema],
        default: [
          { name: 'Inside Chattogram City', charge: 100, estimatedDays: 'Standard city dispatch', isActive: true },
          { name: 'Inside Dhaka Metro', charge: 150, estimatedDays: 'Inter-city courier dispatch', isActive: true },
          { name: 'Outside Chattogram & Dhaka (All Bangladesh)', charge: 200, estimatedDays: 'Nationwide courier dispatch', isActive: true },
        ],
      },
      notes: {
        type: String,
        trim: true,
        default: 'Heavy or sensitive laboratory apparatus may require specialized transport coordination.',
      },
    },
    clients: {
      type: [clientEntrySchema],
      default: [],
    },
    mediaPosts: {
      type: [mediaPostSchema],
      default: [],
    },
    migrations: {
      initialCategoriesSeeded: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
