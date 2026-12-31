import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Brand from '../models/Brand.js';
import Product from '../models/Product.js';
import FAQ from '../models/FAQ.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import StockRequest from '../models/StockRequest.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrCreateSettings } from '../services/settingsService.js';
import { getBkashMode } from '../services/bkashService.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  const obj = settings.toObject();
  delete obj.migrations;
  if (obj.paymentSettings?.bkash) {
    obj.paymentSettings.bkash.resolvedMode = getBkashMode(obj.paymentSettings.bkash);
  }
  res.json({ success: true, settings: obj });
});

export const getPublicCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean();

  // Attach live published product counts per category
  const counts = await Product.aggregate([
    { $match: { isPublished: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  res.json({ success: true, categories: enriched });
});

export const getPublicCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!category) {
    throw new AppError('Category not found.', 404);
  }
  res.json({ success: true, category });
});

export const getPublicBrands = asyncHandler(async (_req, res) => {
  const brands = await Brand.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean();

  const counts = await Product.aggregate([
    { $match: { isPublished: true, brand: { $ne: null } } },
    { $group: { _id: '$brand', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const enriched = brands.map((b) => ({
    ...b,
    productCount: countMap.get(String(b._id)) || 0,
  }));

  res.json({ success: true, brands: enriched });
});

export const getPublicProducts = asyncHandler(async (req, res) => {
  const {
    q = '',
    category = '',
    brand = '',
    minPrice,
    maxPrice,
    availability = '',
    featured = '',
    sort = 'newest',
    page = '1',
    limit = '12',
  } = req.query;

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, Number.parseInt(limit, 10) || 12));

  const filter = { isPublished: true };

  if (category) {
    if (mongoose.Types.ObjectId.isValid(category)) {
      filter.category = new mongoose.Types.ObjectId(category);
    } else {
      const catDoc = await Category.findOne({ slug: String(category).toLowerCase(), isActive: true }).select('_id');
      if (!catDoc) {
        return res.json({
          success: true,
          products: [],
          pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 0 },
        });
      }
      filter.category = catDoc._id;
    }
  }

  if (brand) {
    if (mongoose.Types.ObjectId.isValid(brand)) {
      filter.brand = new mongoose.Types.ObjectId(brand);
    } else {
      const brandDoc = await Brand.findOne({ slug: String(brand).toLowerCase(), isActive: true }).select('_id');
      if (!brandDoc) {
        return res.json({
          success: true,
          products: [],
          pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 0 },
        });
      }
      filter.brand = brandDoc._id;
    }
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (availability && ['in_stock', 'out_of_stock', 'preorder'].includes(availability)) {
    filter.availabilityStatus = availability;
  }

  const priceFilter = {};
  if (minPrice !== undefined && minPrice !== '') {
    const parsedMin = Number(minPrice);
    if (!Number.isNaN(parsedMin) && parsedMin >= 0) priceFilter.$gte = parsedMin;
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    const parsedMax = Number(maxPrice);
    if (!Number.isNaN(parsedMax) && parsedMax >= 0) priceFilter.$lte = parsedMax;
  }
  if (Object.keys(priceFilter).length > 0) {
    filter.$or = [
      { discountPrice: { $ne: null, ...priceFilter } },
      { discountPrice: null, price: priceFilter },
    ];
  }

  const trimmedQuery = String(q).trim();
  if (trimmedQuery) {
    const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
    const [matchedBrands, matchedCategories] = await Promise.all([
      Brand.find({ name: regex, isActive: true }).select('_id').lean(),
      Category.find({ name: regex, isActive: true }).select('_id').lean(),
    ]);

    const searchOr = [
      { name: regex },
      { sku: regex },
      { shortDescription: regex },
      { description: regex },
      { instrumentType: regex },
      { manufacturer: regex },
      { subcategory: regex },
    ];

    if (matchedBrands.length > 0) {
      searchOr.push({ brand: { $in: matchedBrands.map((b) => b._id) } });
    }
    if (matchedCategories.length > 0) {
      searchOr.push({ category: { $in: matchedCategories.map((c) => c._id) } });
    }

    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
      delete filter.$or;
    } else {
      filter.$or = searchOr;
    }
  }

  let sortOption = { createdAt: -1 };
  switch (sort) {
    case 'price_asc':
      sortOption = { price: 1, createdAt: -1 };
      break;
    case 'price_desc':
      sortOption = { price: -1, createdAt: -1 };
      break;
    case 'name_asc':
      sortOption = { name: 1 };
      break;
    case 'featured':
      sortOption = { isFeatured: -1, createdAt: -1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .sort(sortOption)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const searchAutocomplete = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 1) {
    return res.json({ success: true, products: [], categories: [], brands: [] });
  }

  const regex = new RegExp(escapeRegex(q), 'i');

  const [categories, brands] = await Promise.all([
    Category.find({ isActive: true, name: regex }).select('name slug').sort({ displayOrder: 1 }).limit(6).lean(),
    Brand.find({ isActive: true, name: regex }).select('name slug logo').sort({ displayOrder: 1 }).limit(5).lean(),
  ]);

  const productOr = [
    { name: regex },
    { sku: regex },
    { instrumentType: regex },
    { manufacturer: regex },
    { subcategory: regex },
    { shortDescription: regex },
  ];
  if (categories.length) productOr.push({ category: { $in: categories.map((c) => c._id) } });
  if (brands.length) productOr.push({ brand: { $in: brands.map((b) => b._id) } });

  const products = await Product.find({ isPublished: true, $or: productOr })
    .select('name slug sku price discountPrice images availabilityStatus stock manufacturer')
    .populate('brand', 'name slug')
    .populate('category', 'name slug')
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(8)
    .lean();

  res.json({
    success: true,
    products,
    categories,
    brands,
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isPublished: true })
    .populate('category', 'name slug description')
    .populate('brand', 'name slug logo country')
    .populate({
      path: 'relatedProducts',
      match: { isPublished: true },
      select: 'name slug sku price discountPrice images stock availabilityStatus brand category',
      populate: [
        { path: 'brand', select: 'name slug' },
        { path: 'category', select: 'name slug' },
      ],
    });

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  let related = product.relatedProducts || [];
  if (related.length < 4 && product.category) {
    const excludeIds = [product._id, ...related.map((r) => r._id)];
    const fallbackRelated = await Product.find({
      _id: { $nin: excludeIds },
      category: product.category._id,
      isPublished: true,
    })
      .select('name slug sku price discountPrice images stock availabilityStatus brand category')
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .limit(4 - related.length);
    related = [...related, ...fallbackRelated];
  }

  res.json({
    success: true,
    product,
    relatedProducts: related,
  });
});

export const getPublicFaqs = asyncHandler(async (_req, res) => {
  const faqs = await FAQ.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: 1 }).lean();
  res.json({ success: true, faqs });
});

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const name = String(req.body.name || '').trim().slice(0, 120);
  const organization = String(req.body.organization || '').trim().slice(0, 160);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError('Please enter a valid email address.', 400);
  }

  const existing = await NewsletterSubscriber.findOne({ email });
  if (existing) {
    existing.name = name || existing.name;
    existing.organization = organization || existing.organization;
    existing.isActive = true;
    await existing.save();
    return res.json({
      success: true,
      message: 'You are subscribed to Taj Scientific & Surgical Pvt. Ltd. updates.',
    });
  }

  await NewsletterSubscriber.create({ email, name, organization, isActive: true });
  res.status(201).json({
    success: true,
    message: 'Thank you for subscribing to our newsletter.',
  });
});

export const createStockRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID.', 400);
  }

  const product = await Product.findOne({ _id: id, isPublished: true }).select('name sku slug').lean();
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const { customerName, customerPhone, customerEmail, requestedQuantity, note } = req.body;
  const requestDoc = await StockRequest.create({
    product: product._id,
    productName: product.name,
    productSku: product.sku || '',
    customerName,
    customerPhone,
    customerEmail: customerEmail || '',
    requestedQuantity: Number(requestedQuantity || 1),
    note: note || '',
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Your restock request has been sent to our administrator. We will contact you shortly.',
    request: requestDoc,
  });
});
