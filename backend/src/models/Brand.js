import mongoose from 'mongoose';

const logoAssetSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
    logo: {
      type: logoAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    country: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    website: {
      type: String,
      trim: true,
      default: '',
      maxlength: 250,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

brandSchema.index({ isActive: 1, displayOrder: 1, name: 1 });

export default mongoose.model('Brand', brandSchema);
