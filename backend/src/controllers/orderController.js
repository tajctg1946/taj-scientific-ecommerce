import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateOrderNumber } from '../utils/orderNumber.js';
import { getOrCreateSettings, calculateDeliveryCharge } from '../services/settingsService.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';
import { getBkashMode, initiateOfficialBkashPayment } from '../services/bkashService.js';

export const uploadPaymentReceipt = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please attach a receipt image (JPEG, PNG, or WebP).', 400);
  }
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'receipts');
  res.status(201).json({
    success: true,
    receipt: {
      url: uploaded.url,
      publicId: uploaded.publicId,
    },
  });
});

async function deductStockWithFallback(items, session) {
  const deducted = [];
  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isPublished: true,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        { new: true, ...(session ? { session } : {}) }
      );

      if (!updated) {
        throw new AppError(
          `Insufficient stock for "${item.name}". Please review your cart quantities and try again.`,
          409
        );
      }

      if (updated.stock === 0 && updated.availabilityStatus === 'in_stock') {
        await Product.updateOne(
          { _id: updated._id },
          { $set: { availabilityStatus: 'out_of_stock' } },
          session ? { session } : undefined
        );
      }

      deducted.push({ productId: item.product, quantity: item.quantity });
    }
    return deducted;
  } catch (err) {
    if (!session && deducted.length > 0) {
      for (const entry of deducted) {
        await Product.updateOne(
          { _id: entry.productId },
          { $inc: { stock: entry.quantity }, $set: { availabilityStatus: 'in_stock' } }
        );
      }
    }
    throw err;
  }
}

export const createOrder = asyncHandler(async (req, res) => {
  const { idempotencyKey, shippingAddress, paymentMethod, paymentDetails = {} } = req.body;

  // Prevent duplicate order submission when client retries with same idempotency key
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({ user: req.user._id, idempotencyKey }).populate('payment');
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        message: 'Order already recorded.',
        order: existingOrder,
        duplicate: true,
      });
    }
  }

  const settings = await getOrCreateSettings();
  const ps = settings.paymentSettings || {};

  // Verify chosen payment method is enabled by Admin
  if (paymentMethod === 'bank_transfer' && !ps.bankTransfer?.enabled) {
    throw new AppError('Online Bank Transfer is currently unavailable.', 400);
  }
  if (paymentMethod === 'bkash' && !ps.bkash?.enabled) {
    throw new AppError('bKash payment is currently unavailable.', 400);
  }
  if (paymentMethod === 'cash_on_delivery' && !ps.cashOnDelivery?.enabled) {
    throw new AppError('Cash on Delivery is currently unavailable.', 400);
  }

  const bkashMode = getBkashMode(ps.bkash);

  // Validate method-specific payment inputs
  if (paymentMethod === 'bank_transfer') {
    if (!paymentDetails.transactionReference || paymentDetails.transactionReference.trim().length < 3) {
      throw new AppError('Please enter your bank transaction reference number.', 400);
    }
    if (!paymentDetails.paymentDate) {
      throw new AppError('Please provide the bank transfer payment date.', 400);
    }
    if (paymentDetails.paidAmount === undefined || Number(paymentDetails.paidAmount) <= 0) {
      throw new AppError('Please enter the transferred payment amount in BDT.', 400);
    }
  }

  if (paymentMethod === 'bkash' && bkashMode === 'manual') {
    if (!paymentDetails.transactionId || paymentDetails.transactionId.trim().length < 4) {
      throw new AppError('Please enter your bKash Transaction ID (TrxID).', 400);
    }
    if (!paymentDetails.senderNumber || paymentDetails.senderNumber.trim().length < 10) {
      throw new AppError('Please enter the bKash sender mobile number.', 400);
    }
  }

  // Load user's cart and compute authoritative prices from Product collection
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    throw new AppError('Your shopping cart is empty.', 400);
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds }, isPublished: true });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = [];
  for (const cartItem of cart.items) {
    const product = productMap.get(String(cartItem.product));
    if (!product || product.availabilityStatus === 'discontinued') {
      throw new AppError('One or more items in your cart are no longer available.', 400);
    }
    if (product.stock < cartItem.quantity) {
      throw new AppError(
        `Only ${product.stock} unit(s) of "${product.name}" are available in stock.`,
        409
      );
    }

    const unitPrice =
      product.discountPrice !== null &&
      product.discountPrice !== undefined &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price
        ? product.discountPrice
        : product.price;
    const primaryImage = product.images?.find((img) => img.isPrimary)?.url || product.images?.[0]?.url || '';

    orderItems.push({
      product: product._id,
      name: product.name,
      sku: product.sku,
      slug: product.slug,
      image: primaryImage,
      unitPrice,
      originalPrice: product.price,
      quantity: cartItem.quantity,
      lineTotal: unitPrice * cartItem.quantity,
    });
  }

  const subtotal = orderItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const deliveryCharge = calculateDeliveryCharge(settings, subtotal, shippingAddress.deliveryAreaName);
  const total = subtotal + deliveryCharge;

  const initialPaymentStatus =
    paymentMethod === 'cash_on_delivery' ? 'Payment Pending' : 'Awaiting Verification';

  const orderNumber = generateOrderNumber();

  // Optional official bKash gateway initiation if configured
  let gatewayMeta = null;
  if (paymentMethod === 'bkash' && bkashMode === 'gateway') {
    gatewayMeta = await initiateOfficialBkashPayment({
      amount: total,
      orderNumber,
      callbackUrl: `${req.protocol}://${req.get('host')}/api/orders/bkash-callback`,
    });
  }

  const createOrderAndPayment = async (session = null) => {
    await deductStockWithFallback(orderItems, session);

    const [createdOrder] = await Order.create(
      [
        {
          orderNumber,
          ...(idempotencyKey ? { idempotencyKey } : {}),
          user: req.user._id,
          items: orderItems,
          subtotal,
          deliveryCharge,
          total,
          currency: 'BDT',
          shippingAddress,
          paymentMethod,
          paymentStatus: initialPaymentStatus,
          orderStatus: 'Pending',
          deliveryInfo: {
            estimatedDelivery: settings.deliverySettings?.estimatedDeliveryText || '',
          },
          statusHistory: [
            {
              status: 'Pending',
              note: `Order placed via ${paymentMethod.replace(/_/g, ' ')}. Payment status: ${initialPaymentStatus}.`,
              updatedBy: req.user._id,
            },
          ],
        },
      ],
      session ? { session } : undefined
    );

    const paymentDocPayload = {
      order: createdOrder._id,
      user: req.user._id,
      method: paymentMethod,
      amount: total,
      currency: 'BDT',
      status: initialPaymentStatus,
    };

    if (paymentMethod === 'bank_transfer') {
      paymentDocPayload.bankTransfer = {
        bankNameSnapshot: ps.bankTransfer?.bankName || '',
        accountNumberSnapshot: ps.bankTransfer?.accountNumber || '',
        transactionReference: paymentDetails.transactionReference || '',
        paymentDate: paymentDetails.paymentDate || '',
        paidAmount: Number(paymentDetails.paidAmount || total),
        receipt: paymentDetails.receipt || { url: '', publicId: '' },
        senderNotes: paymentDetails.senderNotes || '',
      };
    } else if (paymentMethod === 'bkash') {
      paymentDocPayload.bkash = {
        mode: bkashMode,
        merchantNumberSnapshot: ps.bkash?.merchantNumber || '',
        senderNumber: paymentDetails.senderNumber || '',
        transactionId: paymentDetails.transactionId || '',
        paymentDate: paymentDetails.paymentDate || new Date().toISOString().slice(0, 10),
        paidAmount: Number(paymentDetails.paidAmount || total),
        gatewayPaymentId: gatewayMeta?.paymentId || '',
        gatewayStatus: gatewayMeta?.statusMessage || '',
        receipt: paymentDetails.receipt || { url: '', publicId: '' },
      };
    }

    const [createdPayment] = await Payment.create([paymentDocPayload], session ? { session } : undefined);

    createdOrder.payment = createdPayment._id;
    await createdOrder.save(session ? { session } : undefined);

    await Cart.updateOne(
      { user: req.user._id },
      { $set: { items: [] } },
      session ? { session } : undefined
    );

    return { createdOrder, createdPayment };
  };

  // Attempt MongoDB multi-document transaction (Atlas replica set); gracefully fall back to atomic operations on standalone instances
  let result;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      result = await createOrderAndPayment(session);
    });
  } catch (err) {
    const isTxnUnsupported =
      err?.code === 20 ||
      /Transaction numbers are only allowed on a replica set/i.test(err?.message || '');
    if (isTxnUnsupported) {
      result = await createOrderAndPayment(null);
    } else {
      throw err;
    }
  } finally {
    await session.endSession();
  }

  const populatedOrder = await Order.findById(result.createdOrder._id).populate('payment');

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    order: populatedOrder,
    ...(gatewayMeta?.bkashURL ? { bkashURL: gatewayMeta.bkashURL } : {}),
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 15));

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .populate('payment')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments({ user: req.user._id }),
  ]);

  res.json({
    success: true,
    orders,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getMyOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate('payment');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  res.json({ success: true, order });
});
