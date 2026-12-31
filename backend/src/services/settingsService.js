import WebsiteSettings from '../models/WebsiteSettings.js';
import FAQ from '../models/FAQ.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { slugify } from '../utils/slugify.js';

export const DEFAULT_PRODUCT_CATEGORIES = [
  {
    name: 'Medical Equipment',
    description: 'Clinical diagnostic, monitoring, and patient care medical equipment for hospitals and clinics.',
  },
  {
    name: 'Surgical Instruments',
    description: 'Precision surgical instruments and operating theatre tools for clinical and hospital procedures.',
  },
  {
    name: 'Medical Consumables',
    description: 'Everyday clinical disposables, dressings, syringes, and sterile medical consumables.',
  },
  {
    name: 'Laboratory Chemicals',
    description: 'Analytical-grade reagents, solvents, and specialty chemicals for laboratory testing.',
  },
  {
    name: 'Industrial Chemicals',
    description: 'Quality industrial chemicals for textile, agro, manufacturing, and commercial applications.',
  },
  {
    name: 'Laboratory Apparatus',
    description: 'Essential laboratory glassware, apparatus, and instruments for testing and research labs.',
  },
  {
    name: 'Analytical and Measuring',
    description: 'Precision analytical balances, meters, gauges, and scientific measuring instruments.',
  },
  {
    name: 'Agricultural Science',
    description: 'Soil, water, seed, and crop testing equipment and instruments for agricultural science.',
  },
  {
    name: 'Educational Laboratory',
    description: 'Teaching apparatus, models, and laboratory kits for schools, colleges, and universities.',
  },
  {
    name: 'Hospital Furniture',
    description: 'Hospital beds, examination tables, trolleys, cabinets, and clinical ward furniture.',
  },
  {
    name: 'Lab Reagents',
    description: 'Diagnostic, biochemical, and microbiological reagents for pathology and research labs.',
  },
  {
    name: 'Orthopedic Support',
    description: 'Braces, splints, supports, and rehabilitation aids for orthopedic care and recovery.',
  },
  {
    name: 'Home Healthcare',
    description: 'Blood pressure monitors, nebulizers, glucometers, and home medical care devices.',
  },
  {
    name: 'Hearing Care',
    description: 'Hearing aids, audiology accessories, and personal hearing care solutions.',
  },
  {
    name: 'Safety & Tools',
    description: 'Personal protective equipment, laboratory safety gear, and technical service tools.',
  },
];

const DEFAULT_FAQS = [
  {
    question: 'How do I purchase medical or scientific equipment from Taj Scientific & Surgical Pvt. Ltd.?',
    answer:
      'Browse our catalogue by category, brand, or search term, add your required items to the shopping cart, and proceed to checkout. You can browse freely without an account, and sign in or create a customer account when placing your order.',
    category: 'Ordering',
    displayOrder: 1,
    isPublished: true,
  },
  {
    question: 'How do I create a customer account?',
    answer:
      'Click Account / Register in the website header and provide your full name, email address, Bangladesh phone number, and password. Your account lets you save delivery addresses and track all orders and payment statuses.',
    category: 'Account',
    displayOrder: 2,
    isPublished: true,
  },
  {
    question: 'What payment methods are accepted?',
    answer:
      'We support Online Bank Transfer, bKash Payment, and Cash on Delivery (subject to active payment methods configured by our administration team). All prices and transactions are denominated in Bangladeshi Taka (BDT / ৳).',
    category: 'Payments',
    displayOrder: 3,
    isPublished: true,
  },
  {
    question: 'How does Online Bank Transfer verification work?',
    answer:
      'When you select Online Bank Transfer at checkout, our currently active bank account details are displayed. After completing the transfer, submit your transaction reference, payment date, amount, and receipt screenshot. Your order starts with status "Awaiting Verification" until our team manually verifies the transfer.',
    category: 'Payments',
    displayOrder: 4,
    isPublished: true,
  },
  {
    question: 'How do bKash payments work?',
    answer:
      'Select bKash at checkout to view our configured bKash payment number and instructions. After sending the payment, enter your sender number and bKash Transaction ID (TrxID). Your payment is marked "Awaiting Verification" until confirmed by our accounts team.',
    category: 'Payments',
    displayOrder: 5,
    isPublished: true,
  },
  {
    question: 'Is Cash on Delivery available across Bangladesh?',
    answer:
      'Cash on Delivery orders are recorded with payment status "Payment Pending" and settled in BDT upon delivery. Availability for specialized or high-value institutional orders may be confirmed directly by our team.',
    category: 'Payments',
    displayOrder: 6,
    isPublished: true,
  },
  {
    question: 'How is delivery arranged across Bangladesh?',
    answer:
      'Delivery charges depend on your selected delivery area and are shown clearly at checkout before you confirm your order. Dispatch timing and courier coordination vary by district and equipment handling requirements; please contact us at +880 1737 634507, +880 1796 639960 for urgent institutional scheduling.',
    category: 'Delivery',
    displayOrder: 7,
    isPublished: true,
  },
  {
    question: 'How can I track my order and payment status?',
    answer:
      'Sign in to your Customer Dashboard and open the Orders section. Each order displays its unique order number, item details, payment verification status, current order stage, and courier tracking details once dispatched.',
    category: 'Orders & Tracking',
    displayOrder: 8,
    isPublished: true,
  },
  {
    question: 'What should I do if I need to cancel an order or discuss a return?',
    answer:
      'Please contact our support team as soon as possible by phone at +880 1737 634507, +880 1796 639960 or email at tajctg1946@gmail.com with your order number. Cancellation and return eligibility are handled directly with our team depending on dispatch status and equipment condition.',
    category: 'Cancellations & Support',
    displayOrder: 9,
    isPublished: true,
  },
];

export async function getOrCreateSettings() {
  let settings = await WebsiteSettings.findOne({ key: 'main' });
  if (!settings) {
    settings = await WebsiteSettings.create({ key: 'main' });
  } else {
    let dirty = false;
    if (!settings.company?.phone || settings.company.phone === '+8801737634507') {
      settings.company.phone = '+880 1737 634507, +880 1796 639960';
      dirty = true;
    }
    if (!settings.company?.address || settings.company.address === 'Chattogram, Bangladesh') {
      settings.company.address = '400, Andarkilla, BTA Building, Chittagong-4000, Bangladesh';
      dirty = true;
    }
    if (
      !settings.company?.businessHours ||
      settings.company.businessHours === 'Saturday – Thursday: 9:30 AM – 6:30 PM (BST)'
    ) {
      settings.company.businessHours = '8:00 AM – 10:00 PM';
      dirty = true;
    }
    if (
      !settings.hero?.subheadline ||
      settings.hero.subheadline ===
        'Taj Scientific & Surgical Pvt. Ltd. imports medical, surgical, and scientific instruments from China and distributes them to hospitals, laboratories, clinics, and buyers across Bangladesh.'
    ) {
      settings.hero.subheadline =
        'Taj Scientific & Surgical is one of Bangladesh’s pioneering suppliers, importers, distributors, and retailers of medical equipment, surgical instruments, laboratory equipment, and chemicals. Since 1965, the company has proudly served a distinguished clientele for over six decades, building a strong reputation for reliability, quality, and professional excellence.';
      dirty = true;
    }
    if (
      !settings.company?.aboutIntroduction ||
      settings.company.aboutIntroduction.startsWith(
        'Taj Scientific & Surgical Pvt. Ltd. is dedicated to supplying dependable medical, surgical, and laboratory equipment'
      )
    ) {
      settings.company.aboutIntroduction =
        "Taj Scientific & Surgical Pvt. Ltd. is one of Bangladesh's pioneering companies in the medical, surgical, scientific, and laboratory equipment industry. Established in 1965, we have built a legacy of more than six decades in importing, supplying, distributing, and retailing quality healthcare and scientific products.";
      dirty = true;
    }
    if (
      !settings.company?.businessBackground ||
      settings.company.businessBackground.startsWith(
        'Our operations focus on direct import sourcing, careful product selection'
      )
    ) {
      settings.company.businessBackground =
        "We proudly serve a diverse clientele, including hospitals, clinics, diagnostic centers, medical institutions, educational and research laboratories, healthcare professionals, Agro, Textile and other Industries, and commercial retailers across the country.\n\nWith a strong foundation built on experience, professional integrity, and customer trust, we remain committed to meeting the evolving needs of Bangladesh's healthcare and scientific sectors.";
      dirty = true;
    }
    if (
      !settings.hero?.badge ||
      settings.hero.badge === 'Direct Importer & Nationwide Distributor — Bangladesh'
    ) {
      settings.hero.badge = 'Importer, Retailer, Indenter & Supplier — Bangladesh';
      dirty = true;
    }
    if (
      !settings.company?.tagline ||
      settings.company.tagline === 'Medical & Scientific Equipment Importer & Distributor in Bangladesh'
    ) {
      settings.company.tagline =
        'Medical & Scientific Equipment Importer, Retailer, Indenter & Supplier in Bangladesh';
      dirty = true;
    }
    if (
      !settings.company?.shortDescription ||
      settings.company.shortDescription.startsWith(
        'Taj Scientific & Surgical Pvt. Ltd. imports medical, surgical, and scientific instruments from China'
      )
    ) {
      settings.company.shortDescription =
        'Taj Scientific & Surgical Pvt. Ltd. is a trusted Importer, Retailer, Indenter & Supplier of medical, surgical, scientific, and laboratory equipment and chemicals across Bangladesh.';
      dirty = true;
    }
    if (
      !settings.company?.importAndDistribution ||
      settings.company.importAndDistribution.startsWith(
        'We coordinate direct importation of medical and scientific instruments from China'
      )
    ) {
      settings.company.importAndDistribution =
        'As a dedicated Importer, Retailer, Indenter & Supplier, we coordinate direct importation of medical, surgical, and scientific instruments and manage wholesale, retail, indenting, and nationwide distribution across Chattogram, Dhaka, and all districts of Bangladesh—supporting single-unit clinical purchases as well as institutional procurement enquiries.';
      dirty = true;
    }
    if (
      !settings.footer?.description ||
      settings.footer.description.startsWith(
        'Importing medical, surgical, and scientific instruments from China'
      )
    ) {
      settings.footer.description =
        'Trusted Importer, Retailer, Indenter & Supplier of medical, surgical, and scientific instruments and chemicals throughout Bangladesh.';
      dirty = true;
    }
    if (
      Array.isArray(settings.whyChooseUs) &&
      (settings.whyChooseUs.length === 0 ||
        settings.whyChooseUs[0].title === 'Direct Import & Distribution' ||
        settings.whyChooseUs[0].title === 'Importer, Retailer, Indenter & Supplier')
    ) {
      settings.whyChooseUs = [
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
      ];
      dirty = true;
    }
    if (
      Array.isArray(settings.company?.productSpecializations) &&
      (settings.company.productSpecializations.includes('Surgical Instruments & Operating Theatre Supplies') ||
        settings.company.productSpecializations.includes('Medical Consumables & Clinical Disposables'))
    ) {
      settings.company.productSpecializations = [
        'Laboratory Equipment & Analytical Instruments',
        'Surgical Instruments & Medical Equipment',
        'Diagnostic & Lab Reagents',
        'Laboratory and Industrial Chemicals',
        'Lab Glassware & Medical Consumables',
        'Dental & Safety Equipment',
      ];
      dirty = true;
    }
    if (dirty) {
      await settings.save();
    }
  }
  return settings;
}

export async function seedInitialFaqsIfEmpty() {
  const count = await FAQ.countDocuments();
  if (count === 0) {
    await FAQ.insertMany(DEFAULT_FAQS);
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function seedInitialCategories() {
  const settings = await getOrCreateSettings();
  if (settings.migrations?.initialCategoriesSeeded) {
    return;
  }

  let createdCount = 0;
  for (let idx = 0; idx < DEFAULT_PRODUCT_CATEGORIES.length; idx += 1) {
    const item = DEFAULT_PRODUCT_CATEGORIES[idx];
    const slug = slugify(item.name);
    const existing = await Category.findOne({
      $or: [{ slug }, { name: new RegExp(`^${escapeRegex(item.name)}$`, 'i') }],
    }).select('_id');

    if (!existing) {
      await Category.create({
        name: item.name,
        slug,
        description: item.description,
        displayOrder: idx + 1,
        isActive: true,
      });
      createdCount += 1;
    }
  }

  settings.migrations = {
    ...(settings.migrations?.toObject ? settings.migrations.toObject() : settings.migrations || {}),
    initialCategoriesSeeded: true,
  };
  await settings.save();

  if (createdCount > 0) {
    console.log(`[Seed] Added ${createdCount} initial product categories.`);
  }
}

export async function cleanupZeroDiscountPrices() {
  const res = await Product.updateMany(
    { discountPrice: { $lte: 0 } },
    { $set: { discountPrice: null } }
  );
  if (res.modifiedCount > 0) {
    console.log(`[Migration] Cleared invalid 0 discountPrice on ${res.modifiedCount} product(s).`);
  }
}

export function calculateDeliveryCharge(settings, subtotal, deliveryAreaName) {
  const ds = settings?.deliverySettings || {};
  const threshold = Number(ds.freeDeliveryThreshold || 0);
  if (threshold > 0 && subtotal >= threshold) {
    return 0;
  }
  if (deliveryAreaName && Array.isArray(ds.deliveryAreas)) {
    const matched = ds.deliveryAreas.find(
      (a) => a.isActive && a.name.toLowerCase() === String(deliveryAreaName).toLowerCase()
    );
    if (matched) {
      return Number(matched.charge || 0);
    }
  }
  return Number(ds.defaultCharge || 0);
}
