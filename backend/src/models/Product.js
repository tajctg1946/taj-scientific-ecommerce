import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '' },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 140 },
    value: { type: String, required: true, trim: true, maxlength: 500 },
    group: { type: String, trim: true, default: 'General', maxlength: 80 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 220,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 8000,
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    subcategory: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    instrumentType: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    manufacturer: {
      type: String,
      trim: true,
      default: '',
      maxlength: 160,
    },
    countryOfOrigin: {
      type: String,
      trim: true,
      default: 'China',
      maxlength: 80,
    },
    images: {
      type: [productImageSchema],
      default: [],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discountPrice: {
      type: Number,
      min: 0,
      default: null,
      validate: {
        validator(val) {
          if (val === null || val === undefined) return true;
          return val < this.price;
        },
        message: 'Discounted price must be strictly lower than the selling price.',
      },
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      min: 0,
      default: 5,
    },
    availabilityStatus: {
      type: String,
      enum: ['in_stock', 'out_of_stock', 'preorder', 'discontinued'],
      default: 'in_stock',
      index: true,
    },
    specifications: {
      type: [specificationSchema],
      default: [],
    },
    features: {
      type: [String],
      default: [],
    },
    relatedProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('effectivePrice').get(function () {
  if (this.discountPrice !== null && this.discountPrice !== undefined && this.discountPrice >= 0 && this.discountPrice < this.price) {
    return this.discountPrice;
  }
  return this.price;
});

productSchema.pre('save', function (next) {
  if (this.images && this.images.length > 0 && !this.images.some((img) => img.isPrimary)) {
    this.images[0].isPrimary = true;
  }
  if (this.availabilityStatus !== 'preorder' && this.availabilityStatus !== 'discontinued') {
    this.availabilityStatus = this.stock > 0 ? 'in_stock' : 'out_of_stock';
  }
  next();
});

productSchema.index({
  name: 'text',
  sku: 'text',
  shortDescription: 'text',
  description: 'text',
  instrumentType: 'text',
  manufacturer: 'text',
  subcategory: 'text',
});
productSchema.index({ isPublished: 1, category: 1, price: 1 });
productSchema.index({ isPublished: 1, isFeatured: 1, createdAt: -1 });

export default mongoose.model('Product', productSchema);
