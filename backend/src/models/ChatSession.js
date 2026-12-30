import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      enum: ['customer', 'admin', 'system'],
      required: true,
    },
    senderName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const chatSessionSchema = new mongoose.Schema(
  {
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
    sessionToken: {
      type: String,
      required: true,
      select: false,
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'closed'],
      default: 'active',
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    messages: {
      type: [chatMessageSchema],
      default: [],
    },
    unreadByAdmin: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Automatically clean up expired temporary chat sessions 24 hours after expiry
chatSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 });

export default mongoose.model('ChatSession', chatSessionSchema);
