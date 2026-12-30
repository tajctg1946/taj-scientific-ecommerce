import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Address from '../models/Address.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toJSON(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: user.toJSON(),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully.',
  });
});

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, addresses });
});

export const createAddress = asyncHandler(async (req, res) => {
  const count = await Address.countDocuments({ user: req.user._id });
  const shouldBeDefault = req.body.isDefault || count === 0;

  if (shouldBeDefault) {
    await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
  }

  const address = await Address.create({
    ...req.body,
    user: req.user._id,
    isDefault: shouldBeDefault,
  });

  res.status(201).json({
    success: true,
    message: 'Delivery address added.',
    address,
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const existing = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!existing) {
    throw new AppError('Address not found.', 404);
  }

  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id, _id: { $ne: existing._id } }, { $set: { isDefault: false } });
  }

  Object.assign(existing, req.body);
  await existing.save();

  res.json({
    success: true,
    message: 'Delivery address updated.',
    address: existing,
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const deleted = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deleted) {
    throw new AppError('Address not found.', 404);
  }

  if (deleted.isDefault) {
    const nextAddress = await Address.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    if (nextAddress) {
      nextAddress.isDefault = true;
      await nextAddress.save();
    }
  }

  res.json({
    success: true,
    message: 'Delivery address removed.',
  });
});

export const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) {
    throw new AppError('Address not found.', 404);
  }

  await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
  address.isDefault = true;
  await address.save();

  res.json({
    success: true,
    message: 'Default delivery address updated.',
    address,
  });
});
