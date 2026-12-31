import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function buildHydratedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: [
      { path: 'brand', select: 'name slug' },
      { path: 'category', select: 'name slug' },
    ],
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  let mutated = false;
  const hydratedItems = [];
  const validStoredItems = [];

  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isPublished || product.availabilityStatus === 'discontinued') {
      mutated = true;
      continue;
    }

    const maxQty = product.stock;
    if (maxQty <= 0) {
      mutated = true;
      continue;
    }

    const qty = Math.min(item.quantity, maxQty);
    if (qty !== item.quantity) {
      mutated = true;
    }

    const effectivePrice =
      product.discountPrice !== null &&
      product.discountPrice !== undefined &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

    const primaryImage = product.images?.find((img) => img.isPrimary)?.url || product.images?.[0]?.url || '';

    validStoredItems.push({ product: product._id, quantity: qty });
    hydratedItems.push({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      sku: product.sku,
      brandName: product.brand?.name || '',
      categoryName: product.category?.name || '',
      image: primaryImage,
      price: product.price,
      discountPrice: product.discountPrice,
      unitPrice: effectivePrice,
      stock: product.stock,
      availabilityStatus: product.availabilityStatus,
      quantity: qty,
      lineTotal: effectivePrice * qty,
    });
  }

  if (mutated) {
    cart.items = validStoredItems;
    await cart.save();
  }

  const subtotal = hydratedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const itemCount = hydratedItems.reduce((sum, i) => sum + i.quantity, 0);

  return {
    items: hydratedItems,
    subtotal,
    itemCount,
    currency: 'BDT',
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await buildHydratedCart(req.user._id);
  res.json({ success: true, cart });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findOne({ _id: productId, isPublished: true });
  if (!product) {
    throw new AppError('Product not found or unavailable.', 404);
  }
  if (product.availabilityStatus === 'discontinued' || product.stock <= 0) {
    throw new AppError('This product is currently out of stock.', 400);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const idx = cart.items.findIndex((i) => String(i.product) === String(product._id));
  const nextQty = idx >= 0 ? cart.items[idx].quantity + quantity : quantity;

  if (nextQty > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) of "${product.name}" are currently in stock.`, 400);
  }

  if (idx >= 0) {
    cart.items[idx].quantity = nextQty;
  } else {
    cart.items.push({ product: product._id, quantity: nextQty });
  }

  await cart.save();
  const hydrated = await buildHydratedCart(req.user._id);

  res.json({
    success: true,
    message: 'Added to shopping cart.',
    cart: hydrated,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new AppError('Quantity must be a valid non-negative integer.', 400);
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  if (quantity === 0) {
    cart.items = cart.items.filter((i) => String(i.product) !== String(productId));
    await cart.save();
    const hydrated = await buildHydratedCart(req.user._id);
    return res.json({ success: true, message: 'Item removed from cart.', cart: hydrated });
  }

  const product = await Product.findOne({ _id: productId, isPublished: true });
  if (!product || product.stock <= 0) {
    throw new AppError('Product is currently out of stock.', 400);
  }
  if (quantity > product.stock) {
    throw new AppError(`Cannot exceed available stock (${product.stock} unit(s) available).`, 400);
  }

  const idx = cart.items.findIndex((i) => String(i.product) === String(productId));
  if (idx < 0) {
    cart.items.push({ product: product._id, quantity });
  } else {
    cart.items[idx].quantity = quantity;
  }

  await cart.save();
  const hydrated = await buildHydratedCart(req.user._id);

  res.json({ success: true, message: 'Cart updated.', cart: hydrated });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { items: { product: productId } } }
  );
  const hydrated = await buildHydratedCart(req.user._id);
  res.json({ success: true, message: 'Item removed from cart.', cart: hydrated });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } }, { upsert: true });
  res.json({
    success: true,
    message: 'Cart cleared.',
    cart: { items: [], subtotal: 0, itemCount: 0, currency: 'BDT' },
  });
});

export const syncCart = asyncHandler(async (req, res) => {
  const incoming = req.body.items || [];
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  for (const item of incoming) {
    const product = await Product.findOne({ _id: item.productId, isPublished: true });
    if (!product || product.stock <= 0 || product.availabilityStatus === 'discontinued') continue;

    const idx = cart.items.findIndex((i) => String(i.product) === String(product._id));
    if (idx >= 0) {
      cart.items[idx].quantity = Math.min(product.stock, Math.max(cart.items[idx].quantity, item.quantity));
    } else {
      cart.items.push({
        product: product._id,
        quantity: Math.min(product.stock, item.quantity),
      });
    }
  }

  await cart.save();
  const hydrated = await buildHydratedCart(req.user._id);
  res.json({ success: true, cart: hydrated });
});
