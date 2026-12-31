export interface ImageAsset {
  url: string;
  publicId?: string;
}

export interface ProductImage extends ImageAsset {
  alt?: string;
  isPrimary?: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
  group?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  isActive: boolean;
  isEmailVerified?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
  orderCount?: number;
  totalSpent?: number;
}

export interface Address {
  _id: string;
  label: string;
  recipientName: string;
  phone: string;
  fullAddress: string;
  district: string;
  cityArea: string;
  postalCode?: string;
  deliveryInstructions?: string;
  isDefault: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: ImageAsset;
  subcategories?: string[];
  displayOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: ImageAsset;
  country?: string;
  website?: string;
  displayOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string;
  description: string;
  brand?: Brand | string | null;
  category?: Category | string;
  subcategory?: string;
  instrumentType?: string;
  manufacturer?: string;
  countryOfOrigin?: string;
  images: ProductImage[];
  price: number;
  discountPrice?: number | null;
  effectivePrice?: number;
  stock: number;
  lowStockThreshold: number;
  availabilityStatus: 'in_stock' | 'out_of_stock' | 'preorder' | 'discontinued';
  specifications: ProductSpecification[];
  features: string[];
  relatedProducts?: Product[];
  isFeatured: boolean;
  isPublished: boolean;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  brandName?: string;
  categoryName?: string;
  image?: string;
  price: number;
  discountPrice?: number | null;
  unitPrice: number;
  stock: number;
  availabilityStatus: string;
  quantity: number;
  lineTotal: number;
}

export interface CartState {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  currency: 'BDT';
}

export interface PaymentRecord {
  _id: string;
  method: 'bank_transfer' | 'bkash' | 'cash_on_delivery';
  amount: number;
  status: string;
  bankTransfer?: {
    bankNameSnapshot?: string;
    accountNumberSnapshot?: string;
    transactionReference?: string;
    paymentDate?: string;
    paidAmount?: number;
    receipt?: ImageAsset;
    senderNotes?: string;
  };
  bkash?: {
    mode?: 'manual' | 'gateway';
    merchantNumberSnapshot?: string;
    senderNumber?: string;
    transactionId?: string;
    paymentDate?: string;
    paidAmount?: number;
    receipt?: ImageAsset;
  };
  verification?: {
    reviewedAt?: string;
    decision?: string;
    adminNote?: string;
  };
}

export interface OrderItem {
  product: string;
  name: string;
  sku: string;
  slug?: string;
  image?: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user?: User | string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  currency: string;
  shippingAddress: {
    customerName: string;
    phone: string;
    email: string;
    fullAddress: string;
    district: string;
    cityArea: string;
    postalCode?: string;
    deliveryInstructions?: string;
    deliveryAreaName?: string;
  };
  paymentMethod: 'bank_transfer' | 'bkash' | 'cash_on_delivery';
  paymentStatus: 'Awaiting Verification' | 'Payment Pending' | 'Verified' | 'Paid' | 'Rejected' | 'Refunded';
  orderStatus: 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  payment?: PaymentRecord;
  deliveryInfo?: {
    courierName?: string;
    trackingNumber?: string;
    estimatedDelivery?: string;
    notes?: string;
    shippedAt?: string;
    deliveredAt?: string;
  };
  statusHistory?: Array<{
    status: string;
    note?: string;
    updatedAt: string;
  }>;
  cancelReason?: string;
  createdAt: string;
}

export interface FAQItem {
  _id: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface DeliveryArea {
  name: string;
  charge: number;
  estimatedDays?: string;
  isActive: boolean;
}

export interface ClientEntry {
  _id?: string;
  name: string;
  sector: string;
  location: string;
  description?: string;
  logoUrl?: string;
  logoPublicId?: string;
  isActive: boolean;
}

export type MediaPlatform = 'Article' | 'YouTube' | 'Instagram' | 'TikTok' | 'Facebook';

export interface MediaPost {
  _id?: string;
  title: string;
  platform?: MediaPlatform;
  mediaUrl?: string;
  category: string;
  publishedDate: string;
  summary: string;
  content: string;
  imageUrl?: string;
  imagePublicId?: string;
  isPublished: boolean;
}

export interface WebsiteSettings {
  company: {
    name: string;
    tagline: string;
    shortDescription: string;
    aboutIntroduction: string;
    businessBackground: string;
    importAndDistribution: string;
    productSpecializations: string[];
    values: Array<{ title: string; description: string }>;
    customerCommitment: string;
    phone: string;
    email: string;
    address: string;
    businessHours: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    imageUrl?: string;
    imagePublicId?: string;
  };
  whyChooseUs: Array<{ title: string; description: string; icon?: string }>;
  ctaSection: {
    headline: string;
    description: string;
    primaryButtonLabel: string;
    secondaryButtonLabel: string;
  };
  socialLinks: {
    facebook: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    whatsapp: string;
  };
  footer: {
    description: string;
    copyrightText: string;
  };
  paymentSettings: {
    bankTransfer: {
      enabled: boolean;
      bankName: string;
      accountHolderName: string;
      accountNumber: string;
      branch: string;
      routingNumber: string;
      instructions: string;
    };
    bkash: {
      enabled: boolean;
      mode: 'manual' | 'gateway';
      resolvedMode?: 'manual' | 'gateway';
      merchantNumber: string;
      accountType: 'Merchant' | 'Personal';
      instructions: string;
    };
    cashOnDelivery: {
      enabled: boolean;
      instructions: string;
    };
  };
  deliverySettings: {
    defaultCharge: number;
    freeDeliveryThreshold: number;
    estimatedDeliveryText: string;
    deliveryAreas: DeliveryArea[];
    notes: string;
  };
  clients?: ClientEntry[];
  mediaPosts?: MediaPost[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ChatMessage {
  _id?: string;
  sender: 'customer' | 'admin' | 'system';
  senderName?: string;
  text: string;
  createdAt: string;
}

export interface ChatSession {
  _id: string;
  customerName: string;
  customerPhone: string;
  status: 'active' | 'expired' | 'closed';
  expiresAt: string;
  remainingSeconds: number;
  messages: ChatMessage[];
  unreadByAdmin?: number;
  lastMessageAt: string;
  createdAt: string;
}

export interface StockRequest {
  _id: string;
  product:
    | string
    | {
        _id: string;
        name: string;
        slug: string;
        sku: string;
        stock: number;
        availabilityStatus: string;
      };
  productName: string;
  productSku: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  requestedQuantity: number;
  note?: string;
  status: 'pending' | 'contacted' | 'fulfilled' | 'cancelled';
  adminNote?: string;
  createdAt: string;
}
