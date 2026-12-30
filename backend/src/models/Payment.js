import mongoose from 'mongoose';

const receiptSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    method: {
      type: String,
      enum: ['bank_transfer', 'bkash', 'cash_on_delivery'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'BDT',
    },
    status: {
      type: String,
      enum: ['Awaiting Verification', 'Payment Pending', 'Verified', 'Paid', 'Rejected', 'Refunded'],
      required: true,
      index: true,
    },
    bankTransfer: {
      bankNameSnapshot: { type: String, trim: true, default: '' },
      accountNumberSnapshot: { type: String, trim: true, default: '' },
      transactionReference: { type: String, trim: true, default: '' },
      paymentDate: { type: String, trim: true, default: '' },
      paidAmount: { type: Number, min: 0 },
      receipt: { type: receiptSchema, default: () => ({ url: '', publicId: '' }) },
      senderNotes: { type: String, trim: true, default: '' },
    },
    bkash: {
      mode: { type: String, enum: ['manual', 'gateway'], default: 'manual' },
      merchantNumberSnapshot: { type: String, trim: true, default: '' },
      senderNumber: { type: String, trim: true, default: '' },
      transactionId: { type: String, trim: true, default: '' },
      paymentDate: { type: String, trim: true, default: '' },
      paidAmount: { type: Number, min: 0 },
      gatewayPaymentId: { type: String, trim: true, default: '' },
      gatewayStatus: { type: String, trim: true, default: '' },
      receipt: { type: receiptSchema, default: () => ({ url: '', publicId: '' }) },
    },
    verification: {
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      reviewedAt: { type: Date },
      decision: { type: String, enum: ['', 'verified', 'paid', 'rejected', 'refunded'], default: '' },
      adminNote: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
