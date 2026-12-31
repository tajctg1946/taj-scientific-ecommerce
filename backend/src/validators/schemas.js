import { z } from 'zod';

const bdPhoneRegex = /^(\+?8801|01)[3-9]\d{8}$/;

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').toLowerCase(),
  phone: z
    .string()
    .trim()
    .refine((val) => bdPhoneRegex.test(val.replace(/[\s-]/g, '')), {
      message: 'Please enter a valid Bangladesh phone number (e.g., +88017XXXXXXXX or 017XXXXXXXX).',
    }),
  password: z.string().min(8, 'Password must be at least 8 characters long.').max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Invalid reset token.'),
  password: z.string().min(8, 'New password must be at least 8 characters long.').max(128),
});

export const requestOtpSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  purpose: z.enum(['login', 'verify_email']).optional().default('login'),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Verification code must be a 6-digit number.'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .refine((val) => bdPhoneRegex.test(val.replace(/[\s-]/g, '')), {
      message: 'Please enter a valid Bangladesh phone number.',
    }),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters long.').max(128),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(60).optional().default('Primary'),
  recipientName: z.string().trim().min(2, 'Recipient name is required.').max(120),
  phone: z
    .string()
    .trim()
    .refine((val) => bdPhoneRegex.test(val.replace(/[\s-]/g, '')), {
      message: 'Please enter a valid Bangladesh phone number.',
    }),
  fullAddress: z.string().trim().min(5, 'Full delivery address is required.').max(500),
  district: z.string().trim().min(2, 'District is required.').max(80),
  cityArea: z.string().trim().min(2, 'City or area is required.').max(100),
  postalCode: z.string().trim().max(20).optional().default(''),
  deliveryInstructions: z.string().trim().max(400).optional().default(''),
  isDefault: z.boolean().optional().default(false),
});

export const cartItemSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required.'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(9999),
});

export const cartSyncSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(9999),
      })
    )
    .max(100),
});

export const createOrderSchema = z.object({
  idempotencyKey: z.string().trim().max(120).optional(),
  shippingAddress: z.object({
    customerName: z.string().trim().min(2, 'Customer name is required.').max(120),
    phone: z
      .string()
      .trim()
      .refine((val) => bdPhoneRegex.test(val.replace(/[\s-]/g, '')), {
        message: 'Please enter a valid Bangladesh phone number.',
      }),
    email: z.string().trim().email('Valid email address is required.'),
    fullAddress: z.string().trim().min(5, 'Full delivery address is required.').max(500),
    district: z.string().trim().min(2, 'District is required.').max(80),
    cityArea: z.string().trim().min(2, 'City or area is required.').max(100),
    postalCode: z.string().trim().max(20).optional().default(''),
    deliveryInstructions: z.string().trim().max(400).optional().default(''),
    deliveryAreaName: z.string().trim().max(100).optional().default(''),
  }),
  paymentMethod: z.enum(['bank_transfer', 'bkash', 'cash_on_delivery']),
  paymentDetails: z
    .object({
      transactionReference: z.string().trim().max(160).optional().default(''),
      transactionId: z.string().trim().max(160).optional().default(''),
      senderNumber: z.string().trim().max(30).optional().default(''),
      paymentDate: z.string().trim().max(40).optional().default(''),
      paidAmount: z.coerce.number().min(0).optional(),
      senderNotes: z.string().trim().max(400).optional().default(''),
      receipt: z
        .object({
          url: z.string().trim().optional().default(''),
          publicId: z.string().trim().optional().default(''),
        })
        .optional(),
    })
    .optional()
    .default({}),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(120),
  slug: z.string().trim().max(140).optional(),
  description: z.string().trim().max(600).optional().default(''),
  image: z
    .object({
      url: z.string().trim().optional().default(''),
      publicId: z.string().trim().optional().default(''),
    })
    .optional(),
  subcategories: z.array(z.string().trim().min(1).max(100)).optional().default([]),
  displayOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const brandSchema = z.object({
  name: z.string().trim().min(2, 'Brand name is required.').max(120),
  slug: z.string().trim().max(140).optional(),
  description: z.string().trim().max(600).optional().default(''),
  logo: z
    .object({
      url: z.string().trim().optional().default(''),
      publicId: z.string().trim().optional().default(''),
    })
    .optional(),
  country: z.string().trim().max(80).optional().default(''),
  website: z.string().trim().max(250).optional().default(''),
  displayOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(2, 'Product name is required.').max(220),
    slug: z.string().trim().max(240).optional(),
    sku: z.string().trim().min(2, 'SKU / Product code is required.').max(80),
    shortDescription: z.string().trim().max(400).optional().default(''),
    description: z.string().trim().min(5, 'Product description is required.').max(8000),
    brand: z.string().trim().optional().nullable(),
    category: z.string().trim().min(1, 'Category is required.'),
    subcategory: z.string().trim().max(120).optional().default(''),
    instrumentType: z.string().trim().max(120).optional().default(''),
    manufacturer: z.string().trim().max(160).optional().default(''),
    countryOfOrigin: z.string().trim().max(80).optional().default('China'),
    images: z
      .array(
        z.object({
          url: z.string().trim().url('Image URL must be valid.'),
          publicId: z.string().trim().optional().default(''),
          alt: z.string().trim().optional().default(''),
          isPrimary: z.boolean().optional().default(false),
        })
      )
      .optional()
      .default([]),
    price: z.coerce.number().min(0, 'Selling price must be 0 or greater.'),
    discountPrice: z
      .preprocess((val) => {
        if (val === '' || val === null || val === undefined) return null;
        const num = Number(val);
        if (Number.isNaN(num)) return val;
        return num <= 0 ? null : num;
      }, z.number().positive('Discounted price must be greater than 0.').nullable())
      .optional(),
    stock: z.coerce.number().int().min(0, 'Stock quantity cannot be negative.'),
    lowStockThreshold: z.coerce.number().int().min(0).optional().default(5),
    availabilityStatus: z.enum(['in_stock', 'out_of_stock', 'preorder', 'discontinued']).optional().default('in_stock'),
    specifications: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(140),
          value: z.string().trim().min(1).max(500),
          group: z.string().trim().max(80).optional().default('General'),
        })
      )
      .optional()
      .default([]),
    features: z.array(z.string().trim().min(1).max(300)).optional().default([]),
    relatedProducts: z.array(z.string().trim()).optional().default([]),
    isFeatured: z.boolean().optional().default(false),
    isPublished: z.boolean().optional().default(true),
  })
  .refine(
    (data) => {
      if (data.discountPrice === null || data.discountPrice === undefined || data.discountPrice === '') {
        return true;
      }
      return Number(data.discountPrice) < Number(data.price);
    },
    {
      message: 'Discounted price must be lower than the selling price.',
      path: ['discountPrice'],
    }
  );

export const faqSchema = z.object({
  question: z.string().trim().min(5, 'Question is required.').max(350),
  answer: z.string().trim().min(5, 'Answer is required.').max(3000),
  category: z.string().trim().max(80).optional().default('General'),
  displayOrder: z.coerce.number().int().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
  note: z.string().trim().max(400).optional().default(''),
});

export const verifyPaymentSchema = z.object({
  decision: z.enum(['verified', 'paid', 'rejected', 'refunded']),
  adminNote: z.string().trim().max(500).optional().default(''),
});

export const updateDeliveryInfoSchema = z.object({
  courierName: z.string().trim().max(120).optional().default(''),
  trackingNumber: z.string().trim().max(120).optional().default(''),
  estimatedDelivery: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(400).optional().default(''),
});

export const createChatSessionSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  phone: z
    .string()
    .trim()
    .min(6, 'Please enter a valid phone number.')
    .max(25)
    .regex(/^[+0-9\s()-]{6,25}$/, 'Please enter a valid phone number.'),
  initialMessage: z.string().trim().max(1500).optional().default(''),
});

export const chatMessageSchema = z.object({
  text: z.string().trim().min(1, 'Message cannot be empty.').max(1500, 'Message is too long.'),
});

export const stockRequestSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name.').max(120),
  customerPhone: z
    .string()
    .trim()
    .min(6, 'Please enter a valid phone number.')
    .max(25)
    .regex(/^[+0-9\s()-]{6,25}$/, 'Please enter a valid phone number.'),
  customerEmail: z
    .union([z.string().trim().email('Please enter a valid email address.'), z.literal('')])
    .optional()
    .default(''),
  requestedQuantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(9999).optional().default(1),
  note: z.string().trim().max(600).optional().default(''),
});

export const updateStockRequestSchema = z.object({
  status: z.enum(['pending', 'contacted', 'fulfilled', 'cancelled']),
  adminNote: z.string().trim().max(500).optional().default(''),
});
