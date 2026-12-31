import Category from '../models/Category.js';
import Brand from '../models/Brand.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Address from '../models/Address.js';
import Cart from '../models/Cart.js';
import FAQ from '../models/FAQ.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import StockRequest from '../models/StockRequest.js';
import AdminActivityLog from '../models/AdminActivityLog.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../services/cloudinaryService.js';
import { getOrCreateSettings } from '../services/settingsService.js';
import { logAdminActivity } from '../services/auditLogService.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* ==================== OVERVIEW ANALYTICS ==================== */

export const getDashboardOverview = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    salesAgg,
    orderCounts,
    paymentMethodBreakdown,
    monthlyRevenue,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    recentOrders,
    awaitingVerificationCount,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalSales: { $sum: '$total' }, totalOrders: { $sum: 1 } } },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: '$paymentMethod', count: { $sum: 1 }, amount: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: 'Cancelled' },
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
      .select('name sku stock lowStockThreshold price availabilityStatus images')
      .populate('category', 'name')
      .sort({ stock: 1 })
      .limit(10)
      .lean(),
    Order.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Order.countDocuments({ paymentStatus: 'Awaiting Verification', orderStatus: { $ne: 'Cancelled' } }),
  ]);

  const statusMap = {};
  let allOrdersTotal = 0;
  for (const row of orderCounts) {
    statusMap[row._id] = row.count;
    allOrdersTotal += row.count;
  }

  res.json({
    success: true,
    overview: {
      totalSales: salesAgg[0]?.totalSales || 0,
      totalOrders: allOrdersTotal,
      pendingOrders: (statusMap.Pending || 0) + (statusMap.Confirmed || 0) + (statusMap.Processing || 0),
      completedOrders: statusMap.Delivered || 0,
      cancelledOrders: statusMap.Cancelled || 0,
      awaitingVerificationCount,
      totalCustomers,
      totalProducts,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      recentOrders,
      orderStatusBreakdown: statusMap,
      paymentMethodBreakdown,
      monthlyRevenue: monthlyRevenue.map((item) => ({
        year: item._id.year,
        month: item._id.month,
        label: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
        revenue: item.revenue,
        orders: item.orders,
      })),
    },
  });
});

/* ==================== IMAGE UPLOADS ==================== */

export const uploadAdminImages = asyncHandler(async (req, res) => {
  const folder = String(req.query.folder || 'products');
  const files = req.files && req.files.length > 0 ? req.files : req.file ? [req.file] : [];

  if (files.length === 0) {
    throw new AppError('No image files were provided.', 400);
  }

  const uploaded = await Promise.all(
    files.map((file) => uploadBufferToCloudinary(file.buffer, folder))
  );

  res.status(201).json({
    success: true,
    images: uploaded,
  });
});

export const deleteAdminImage = asyncHandler(async (req, res) => {
  const publicId = decodeURIComponent(req.params.publicId || '');
  if (!publicId) {
    throw new AppError('Image publicId is required.', 400);
  }
  await deleteFromCloudinary(publicId);
  res.json({ success: true, message: 'Image removed.' });
});

/* ==================== PRODUCTS ==================== */

export const adminListProducts = asyncHandler(async (req, res) => {
  const { q = '', category = '', brand = '', status = '', page = '1', limit = '20' } = req.query;
  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));

  const filter = {};
  if (q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: regex }, { sku: regex }, { manufacturer: regex }, { instrumentType: regex }];
  }
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (status === 'published') filter.isPublished = true;
  if (status === 'unpublished') filter.isPublished = false;
  if (status === 'low_stock') filter.$expr = { $lte: ['$stock', '$lowStockThreshold'] };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

export const adminGetProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .populate('relatedProducts', 'name sku slug');
  if (!product) throw new AppError('Product not found.', 404);
  res.json({ success: true, product });
});

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = await generateUniqueSlug(Product, data.slug || data.name);
  data.sku = data.sku.toUpperCase();
  data.brand = data.brand || undefined;
  data.discountPrice =
    data.discountPrice === '' ||
    data.discountPrice === undefined ||
    data.discountPrice === null ||
    Number(data.discountPrice) <= 0
      ? null
      : Number(data.discountPrice);

  const product = await Product.create(data);

  await logAdminActivity(req, {
    action: 'CREATE_PRODUCT',
    entityType: 'Product',
    entityId: product._id,
    summary: `Created product "${product.name}" (SKU: ${product.sku})`,
  });

  const populated = await Product.findById(product._id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug');

  res.status(201).json({ success: true, message: 'Product created.', product: populated });
});

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found.', 404);

  const data = { ...req.body };
  if (data.slug && data.slug !== product.slug) {
    data.slug = await generateUniqueSlug(Product, data.slug, product._id);
  }
  if (data.sku) data.sku = data.sku.toUpperCase();
  if ('brand' in data) data.brand = data.brand || undefined;
  if ('discountPrice' in data) {
    data.discountPrice =
      data.discountPrice === '' ||
      data.discountPrice === undefined ||
      data.discountPrice === null ||
      Number(data.discountPrice) <= 0
        ? null
        : Number(data.discountPrice);
  }

  Object.assign(product, data);
  await product.save();

  await logAdminActivity(req, {
    action: 'UPDATE_PRODUCT',
    entityType: 'Product',
    entityId: product._id,
    summary: `Updated product "${product.name}" (SKU: ${product.sku})`,
  });

  const populated = await Product.findById(product._id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug');

  res.json({ success: true, message: 'Product updated.', product: populated });
});

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError('Product not found.', 404);

  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      if (img.publicId) await deleteFromCloudinary(img.publicId);
    }
  }

  await logAdminActivity(req, {
    action: 'DELETE_PRODUCT',
    entityType: 'Product',
    entityId: product._id,
    summary: `Deleted product "${product.name}" (SKU: ${product.sku})`,
  });

  res.json({ success: true, message: 'Product deleted.' });
});

/* ==================== CATEGORIES ==================== */

export const adminListCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    categories: categories.map((c) => ({ ...c, productCount: map.get(String(c._id)) || 0 })),
  });
});

export const adminCreateCategory = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = await generateUniqueSlug(Category, data.slug || data.name);
  const category = await Category.create(data);

  await logAdminActivity(req, {
    action: 'CREATE_CATEGORY',
    entityType: 'Category',
    entityId: category._id,
    summary: `Created category "${category.name}"`,
  });

  res.status(201).json({ success: true, message: 'Category created.', category });
});

export const adminUpdateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found.', 404);

  const previousPublicId = category.image?.publicId || '';
  const data = { ...req.body };
  if (data.slug && data.slug !== category.slug) {
    data.slug = await generateUniqueSlug(Category, data.slug, category._id);
  }
  Object.assign(category, data);
  await category.save();

  const nextPublicId = category.image?.publicId || '';
  if (previousPublicId && previousPublicId !== nextPublicId) {
    await deleteFromCloudinary(previousPublicId);
  }

  await logAdminActivity(req, {
    action: 'UPDATE_CATEGORY',
    entityType: 'Category',
    entityId: category._id,
    summary: `Updated category "${category.name}"`,
  });

  res.json({ success: true, message: 'Category updated.', category });
});

export const adminDeleteCategory = asyncHandler(async (req, res) => {
  const linkedProducts = await Product.countDocuments({ category: req.params.id });
  if (linkedProducts > 0) {
    throw new AppError(
      `Cannot delete category because ${linkedProducts} product(s) are assigned to it. Reassign or remove them first.`,
      409
    );
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found.', 404);
  if (category.image?.publicId) await deleteFromCloudinary(category.image.publicId);

  await logAdminActivity(req, {
    action: 'DELETE_CATEGORY',
    entityType: 'Category',
    entityId: category._id,
    summary: `Deleted category "${category.name}"`,
  });

  res.json({ success: true, message: 'Category deleted.' });
});

export const adminReorderCategories = asyncHandler(async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  await Promise.all(
    items.map((item) =>
      Category.updateOne({ _id: item.id }, { $set: { displayOrder: Number(item.displayOrder) || 0 } })
    )
  );
  res.json({ success: true, message: 'Category order updated.' });
});

/* ==================== BRANDS ==================== */

export const adminListBrands = asyncHandler(async (_req, res) => {
  const brands = await Brand.find().sort({ displayOrder: 1, name: 1 }).lean();
  const counts = await Product.aggregate([
    { $match: { brand: { $ne: null } } },
    { $group: { _id: '$brand', count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    brands: brands.map((b) => ({ ...b, productCount: map.get(String(b._id)) || 0 })),
  });
});

export const adminCreateBrand = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = await generateUniqueSlug(Brand, data.slug || data.name);
  const brand = await Brand.create(data);

  await logAdminActivity(req, {
    action: 'CREATE_BRAND',
    entityType: 'Brand',
    entityId: brand._id,
    summary: `Created brand "${brand.name}"`,
  });

  res.status(201).json({ success: true, message: 'Brand created.', brand });
});

export const adminUpdateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) throw new AppError('Brand not found.', 404);

  const data = { ...req.body };
  if (data.slug && data.slug !== brand.slug) {
    data.slug = await generateUniqueSlug(Brand, data.slug, brand._id);
  }
  Object.assign(brand, data);
  await brand.save();

  await logAdminActivity(req, {
    action: 'UPDATE_BRAND',
    entityType: 'Brand',
    entityId: brand._id,
    summary: `Updated brand "${brand.name}"`,
  });

  res.json({ success: true, message: 'Brand updated.', brand });
});

export const adminDeleteBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findByIdAndDelete(req.params.id);
  if (!brand) throw new AppError('Brand not found.', 404);

  await Product.updateMany({ brand: brand._id }, { $unset: { brand: '' } });
  if (brand.logo?.publicId) await deleteFromCloudinary(brand.logo.publicId);

  await logAdminActivity(req, {
    action: 'DELETE_BRAND',
    entityType: 'Brand',
    entityId: brand._id,
    summary: `Deleted brand "${brand.name}"`,
  });

  res.json({ success: true, message: 'Brand deleted.' });
});

/* ==================== ORDERS ==================== */

export const adminListOrders = asyncHandler(async (req, res) => {
  const { q = '', paymentMethod = '', orderStatus = '', paymentStatus = '', page = '1', limit = '20' } = req.query;
  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));

  const filter = {};
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (orderStatus) filter.orderStatus = orderStatus;
  if (paymentStatus) filter.paymentStatus = paymentStatus;

  if (q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'shippingAddress.customerName': regex },
      { 'shippingAddress.phone': regex },
      { 'shippingAddress.email': regex },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email phone')
      .populate('payment')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

export const adminGetOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone isActive')
    .populate('payment');
  if (!order) throw new AppError('Order not found.', 404);
  res.json({ success: true, order });
});

async function restoreOrderStock(order) {
  if (order.stockRestored) return;
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product },
      {
        $inc: { stock: item.quantity },
      }
    );
    const prod = await Product.findById(item.product);
    if (prod && prod.stock > 0 && prod.availabilityStatus === 'out_of_stock') {
      prod.availabilityStatus = 'in_stock';
      await prod.save();
    }
  }
  order.stockRestored = true;
}

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, note } = req.body;
  const order = await Order.findById(req.params.id).populate('payment');
  if (!order) throw new AppError('Order not found.', 404);

  if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
    await restoreOrderStock(order);
    order.cancelledAt = new Date();
    order.cancelReason = note || 'Cancelled by administrator';
  }

  if (orderStatus === 'Shipped' && !order.deliveryInfo.shippedAt) {
    order.deliveryInfo.shippedAt = new Date();
  }
  if (orderStatus === 'Delivered' && !order.deliveryInfo.deliveredAt) {
    order.deliveryInfo.deliveredAt = new Date();
  }

  order.orderStatus = orderStatus;
  order.statusHistory.push({
    status: orderStatus,
    note: note || `Order status updated to ${orderStatus}`,
    updatedBy: req.user._id,
  });

  await order.save();

  await logAdminActivity(req, {
    action: 'UPDATE_ORDER_STATUS',
    entityType: 'Order',
    entityId: order._id,
    summary: `Changed order ${order.orderNumber} status to ${orderStatus}`,
    metadata: { note },
  });

  res.json({ success: true, message: 'Order status updated.', order });
});

export const adminVerifyOrderPayment = asyncHandler(async (req, res) => {
  const { decision, adminNote } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found.', 404);

  const payment = await Payment.findOne({ order: order._id });
  if (!payment) throw new AppError('Payment record not found.', 404);

  const statusMap = {
    verified: 'Verified',
    paid: 'Paid',
    rejected: 'Rejected',
    refunded: 'Refunded',
  };
  const nextPaymentStatus = statusMap[decision];

  payment.status = nextPaymentStatus;
  payment.verification = {
    reviewedBy: req.user._id,
    reviewedAt: new Date(),
    decision,
    adminNote: adminNote || '',
  };
  await payment.save();

  order.paymentStatus = nextPaymentStatus;
  if ((decision === 'verified' || decision === 'paid') && order.orderStatus === 'Pending') {
    order.orderStatus = 'Confirmed';
  }
  order.statusHistory.push({
    status: order.orderStatus,
    note: `Payment marked "${nextPaymentStatus}"${adminNote ? ` — ${adminNote}` : ''}`,
    updatedBy: req.user._id,
  });
  await order.save();

  await logAdminActivity(req, {
    action: 'VERIFY_PAYMENT',
    entityType: 'Order',
    entityId: order._id,
    summary: `Marked payment for order ${order.orderNumber} as ${nextPaymentStatus}`,
    metadata: { decision, adminNote },
  });

  const populated = await Order.findById(order._id).populate('user', 'name email phone').populate('payment');
  res.json({ success: true, message: `Payment status updated to ${nextPaymentStatus}.`, order: populated });
});

export const adminUpdateOrderDelivery = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('payment');
  if (!order) throw new AppError('Order not found.', 404);

  order.deliveryInfo = {
    ...order.deliveryInfo?.toObject?.(),
    ...req.body,
  };
  await order.save();

  await logAdminActivity(req, {
    action: 'UPDATE_DELIVERY_INFO',
    entityType: 'Order',
    entityId: order._id,
    summary: `Updated delivery tracking details for order ${order.orderNumber}`,
  });

  res.json({ success: true, message: 'Delivery information updated.', order });
});

export const adminCancelOrder = asyncHandler(async (req, res) => {
  const reason = String(req.body.reason || 'Cancelled by administrator').trim();
  const order = await Order.findById(req.params.id).populate('payment');
  if (!order) throw new AppError('Order not found.', 404);

  if (order.orderStatus === 'Cancelled') {
    throw new AppError('This order is already cancelled.', 400);
  }
  if (order.orderStatus === 'Delivered') {
    throw new AppError('Delivered orders cannot be cancelled automatically.', 400);
  }

  await restoreOrderStock(order);
  order.orderStatus = 'Cancelled';
  order.cancelledAt = new Date();
  order.cancelReason = reason;
  order.statusHistory.push({
    status: 'Cancelled',
    note: `Order cancelled. Stock restored. Reason: ${reason}`,
    updatedBy: req.user._id,
  });
  await order.save();

  await logAdminActivity(req, {
    action: 'CANCEL_ORDER',
    entityType: 'Order',
    entityId: order._id,
    summary: `Cancelled order ${order.orderNumber} and restored inventory`,
    metadata: { reason },
  });

  res.json({ success: true, message: 'Order cancelled and stock restored.', order });
});

/* ==================== CUSTOMERS ==================== */

export const adminListCustomers = asyncHandler(async (req, res) => {
  const { q = '', status = '', page = '1', limit = '20' } = req.query;
  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));

  const filter = { role: 'customer' };
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;
  if (q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const [customers, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    User.countDocuments(filter),
  ]);

  const ids = customers.map((c) => c._id);
  const orderStats = await Order.aggregate([
    { $match: { user: { $in: ids } } },
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: { $cond: [{ $ne: ['$orderStatus', 'Cancelled'] }, '$total', 0] } },
      },
    },
  ]);
  const statMap = new Map(orderStats.map((s) => [String(s._id), s]));

  const sanitized = customers.map((c) => {
    const stats = statMap.get(String(c._id)) || { orderCount: 0, totalSpent: 0 };
    return {
      _id: c._id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      role: c.role,
      isActive: c.isActive,
      isEmailVerified: Boolean(c.isEmailVerified),
      createdAt: c.createdAt,
      lastLoginAt: c.lastLoginAt,
      orderCount: stats.orderCount,
      totalSpent: stats.totalSpent,
    };
  });

  res.json({
    success: true,
    customers: sanitized,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

export const adminGetCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new AppError('Customer not found.', 404);

  const [orders, addresses] = await Promise.all([
    Order.find({ user: customer._id }).populate('payment').sort({ createdAt: -1 }).limit(50),
    Address.find({ user: customer._id }).sort({ isDefault: -1, createdAt: -1 }),
  ]);

  res.json({ success: true, customer: customer.toJSON(), orders, addresses });
});

export const adminToggleCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new AppError('Customer not found.', 404);

  customer.isActive = Boolean(req.body.isActive);
  await customer.save();

  await logAdminActivity(req, {
    action: customer.isActive ? 'ACTIVATE_CUSTOMER' : 'DEACTIVATE_CUSTOMER',
    entityType: 'User',
    entityId: customer._id,
    summary: `${customer.isActive ? 'Activated' : 'Deactivated'} customer ${customer.email}`,
  });

  res.json({
    success: true,
    message: `Customer account ${customer.isActive ? 'activated' : 'deactivated'}.`,
    customer: customer.toJSON(),
  });
});

export const adminDeleteCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer) throw new AppError('User not found.', 404);

  if (customer.role === 'admin' || String(customer._id) === String(req.user._id)) {
    throw new AppError('Administrator accounts cannot be deleted from this panel.', 403);
  }

  await Promise.all([
    Cart.deleteMany({ user: customer._id }),
    Address.deleteMany({ user: customer._id }),
    User.deleteOne({ _id: customer._id }),
  ]);

  await logAdminActivity(req, {
    action: 'DELETE_CUSTOMER',
    entityType: 'User',
    entityId: customer._id,
    summary: `Deleted user account ${customer.name} (${customer.email})`,
  });

  res.json({
    success: true,
    message: `User "${customer.name}" (${customer.email}) has been deleted permanently.`,
  });
});

/* ==================== SETTINGS (CMS, PAYMENT, DELIVERY) ==================== */

export const adminGetSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.json({ success: true, settings });
});

export const adminUpdateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  const allowedSections = [
    'company',
    'hero',
    'whyChooseUs',
    'ctaSection',
    'socialLinks',
    'footer',
    'paymentSettings',
    'deliverySettings',
    'clients',
    'mediaPosts',
  ];

  const updatedSections = [];
  for (const section of allowedSections) {
    if (req.body[section] !== undefined) {
      if (Array.isArray(req.body[section])) {
        settings[section] = req.body[section];
      } else if (typeof req.body[section] === 'object' && req.body[section] !== null) {
        const currentObj = settings[section]?.toObject ? settings[section].toObject() : settings[section] || {};
        settings[section] = { ...currentObj, ...req.body[section] };
      }
      updatedSections.push(section);
    }
  }

  await settings.save();

  await logAdminActivity(req, {
    action: 'UPDATE_SETTINGS',
    entityType: 'WebsiteSettings',
    entityId: settings._id,
    summary: `Updated settings sections: ${updatedSections.join(', ') || 'general'}`,
  });

  res.json({ success: true, message: 'Settings saved successfully.', settings });
});

/* ==================== FAQS ==================== */

export const adminListFaqs = asyncHandler(async (_req, res) => {
  const faqs = await FAQ.find().sort({ displayOrder: 1, createdAt: 1 });
  res.json({ success: true, faqs });
});

export const adminCreateFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.create(req.body);
  await logAdminActivity(req, {
    action: 'CREATE_FAQ',
    entityType: 'FAQ',
    entityId: faq._id,
    summary: `Created FAQ: "${faq.question.slice(0, 80)}"`,
  });
  res.status(201).json({ success: true, message: 'FAQ added.', faq });
});

export const adminUpdateFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!faq) throw new AppError('FAQ not found.', 404);
  await logAdminActivity(req, {
    action: 'UPDATE_FAQ',
    entityType: 'FAQ',
    entityId: faq._id,
    summary: `Updated FAQ: "${faq.question.slice(0, 80)}"`,
  });
  res.json({ success: true, message: 'FAQ updated.', faq });
});

export const adminDeleteFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.findByIdAndDelete(req.params.id);
  if (!faq) throw new AppError('FAQ not found.', 404);
  await logAdminActivity(req, {
    action: 'DELETE_FAQ',
    entityType: 'FAQ',
    entityId: faq._id,
    summary: `Deleted FAQ: "${faq.question.slice(0, 80)}"`,
  });
  res.json({ success: true, message: 'FAQ deleted.' });
});

export const adminReorderFaqs = asyncHandler(async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  await Promise.all(
    items.map((item) =>
      FAQ.updateOne({ _id: item.id }, { $set: { displayOrder: Number(item.displayOrder) || 0 } })
    )
  );
  res.json({ success: true, message: 'FAQ order updated.' });
});

/* ==================== ACTIVITY LOGS ==================== */

export const adminListActivityLogs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30));

  const [logs, total] = await Promise.all([
    AdminActivityLog.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AdminActivityLog.countDocuments(),
  ]);

  res.json({
    success: true,
    logs,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

/* ==================== NEWSLETTER SUBSCRIBERS ==================== */

export const adminListNewsletterSubscribers = asyncHandler(async (_req, res) => {
  const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, subscribers });
});

export const adminDeleteNewsletterSubscriber = asyncHandler(async (req, res) => {
  const removed = await NewsletterSubscriber.findByIdAndDelete(req.params.id);
  if (!removed) throw new AppError('Subscriber not found.', 404);
  await logAdminActivity(req, {
    action: 'DELETE_SUBSCRIBER',
    entityType: 'NewsletterSubscriber',
    entityId: removed._id,
    summary: `Removed newsletter subscriber ${removed.email}`,
  });
  res.json({ success: true, message: 'Subscriber removed.' });
});

/* ==================== OUT-OF-STOCK PRODUCT REQUESTS ==================== */

export const adminListStockRequests = asyncHandler(async (req, res) => {
  const status = String(req.query.status || '').trim();
  const filter = {};
  if (['pending', 'contacted', 'fulfilled', 'cancelled'].includes(status)) {
    filter.status = status;
  }

  const [requests, pendingCount] = await Promise.all([
    StockRequest.find(filter)
      .populate('product', 'name slug sku stock availabilityStatus images')
      .sort({ createdAt: -1 })
      .limit(150)
      .lean(),
    StockRequest.countDocuments({ status: 'pending' }),
  ]);

  res.json({ success: true, requests, pendingCount });
});

export const adminUpdateStockRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid stock request ID.', 400);
  }
  const requestDoc = await StockRequest.findById(id);
  if (!requestDoc) throw new AppError('Stock request not found.', 404);

  requestDoc.status = req.body.status;
  if (typeof req.body.adminNote === 'string') {
    requestDoc.adminNote = req.body.adminNote;
  }
  await requestDoc.save();

  await logAdminActivity(req, {
    action: 'UPDATE_STOCK_REQUEST',
    entityType: 'StockRequest',
    entityId: requestDoc._id,
    summary: `Marked stock request for "${requestDoc.productName}" (${requestDoc.customerName}) as ${requestDoc.status}`,
  });

  res.json({ success: true, message: 'Stock request updated.', request: requestDoc });
});

export const adminDeleteStockRequest = asyncHandler(async (req, res) => {
  const deleted = await StockRequest.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Stock request not found.', 404);

  await logAdminActivity(req, {
    action: 'DELETE_STOCK_REQUEST',
    entityType: 'StockRequest',
    entityId: deleted._id,
    summary: `Deleted stock request for "${deleted.productName}" (${deleted.customerName})`,
  });

  res.json({ success: true, message: 'Stock request deleted.' });
});
