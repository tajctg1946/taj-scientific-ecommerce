import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: {
      type: String,
      trim: true,
      default: 'Primary',
      maxlength: 60,
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    fullAddress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    cityArea: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    postalCode: {
      type: String,
      trim: true,
      default: '',
      maxlength: 20,
    },
    deliveryInstructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

addressSchema.index({ user: 1, isDefault: -1, createdAt: -1 });

export default mongoose.model('Address', addressSchema);
