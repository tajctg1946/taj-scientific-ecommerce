import mongoose from 'mongoose';

const stockRequestSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    productSku: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      maxlength: 160,
    },
    requestedQuantity: {
      type: Number,
      min: 1,
      default: 1,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
    status: {
      type: String,
      enum: ['pending', 'contacted', 'fulfilled', 'cancelled'],
      default: 'pending',
      index: true,
    },
    adminNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
  },
  { timestamps: true }
);

stockRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('StockRequest', stockRequestSchema);
