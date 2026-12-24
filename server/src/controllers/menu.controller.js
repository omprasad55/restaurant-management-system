import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { MenuItem } from '../models/MenuItem.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const listMenuItems = asyncHandler(async (req, res) => {
  const { search, category, availability, includeArchived } = req.validated.query || {};
  const filter = {};

  if (includeArchived !== 'true') {
    filter.isActive = true;
  }
  if (category && mongoose.isValidObjectId(category)) {
    filter.category = category;
  }
  if (availability === 'available') {
    filter.isAvailable = true;
  } else if (availability === 'unavailable') {
    filter.isAvailable = false;
  }
  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: 'i' };
  }

  const items = await MenuItem.find(filter)
    .populate('category', 'name isActive sortOrder')
    .sort({ createdAt: -1 });

  return sendSuccess(res, {
    message: 'Menu items fetched.',
    data: { items },
  });
});

export const getMenuItem = asyncHandler(async (req, res) => {
  const { itemId } = req.validated.params;
  const item = await MenuItem.findById(itemId).populate('category', 'name isActive sortOrder');
  if (!item) {
    throw new ApiError(404, 'Menu item not found.');
  }
  return sendSuccess(res, { message: 'Menu item fetched.', data: { item } });
});

export const createMenuItem = asyncHandler(async (req, res) => {
  const { name, description, price, categoryId, imageUrl, isAvailable, prepTimeMinutes, optionGroups } =
    req.validated.body;

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, 'Selected category does not exist.');
  }

  const item = await MenuItem.create({
    name,
    description,
    price,
    category: category._id,
    imageUrl,
    isAvailable,
    isActive: true,
    prepTimeMinutes,
    optionGroups,
  });

  await item.populate('category', 'name isActive sortOrder');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Menu item created successfully.',
    data: { item },
  });
});

export const updateMenuItem = asyncHandler(async (req, res) => {
  const { itemId } = req.validated.params;
  const updates = req.validated.body;

  const item = await MenuItem.findById(itemId);
  if (!item) {
    throw new ApiError(404, 'Menu item not found.');
  }

  if (updates.categoryId !== undefined) {
    const category = await Category.findById(updates.categoryId);
    if (!category) {
      throw new ApiError(404, 'Selected category does not exist.');
    }
    item.category = category._id;
  }

  if (updates.name !== undefined) item.name = updates.name;
  if (updates.description !== undefined) item.description = updates.description;
  if (updates.price !== undefined) item.price = updates.price;
  if (updates.imageUrl !== undefined) item.imageUrl = updates.imageUrl;
  if (updates.isAvailable !== undefined) item.isAvailable = updates.isAvailable;
  if (updates.isActive !== undefined) item.isActive = updates.isActive;
  if (updates.prepTimeMinutes !== undefined) item.prepTimeMinutes = updates.prepTimeMinutes;
  if (updates.optionGroups !== undefined) item.optionGroups = updates.optionGroups;

  await item.save();
  await item.populate('category', 'name isActive sortOrder');

  return sendSuccess(res, {
    message: 'Menu item updated successfully.',
    data: { item },
  });
});

export const toggleAvailability = asyncHandler(async (req, res) => {
  const { itemId } = req.validated.params;
  const { isAvailable } = req.validated.body;

  const item = await MenuItem.findByIdAndUpdate(
    itemId,
    { $set: { isAvailable } },
    { new: true, runValidators: true }
  ).populate('category', 'name isActive sortOrder');

  if (!item) {
    throw new ApiError(404, 'Menu item not found.');
  }

  return sendSuccess(res, {
    message: `Item marked as ${isAvailable ? 'available' : 'unavailable'}.`,
    data: { item },
  });
});

export const archiveMenuItem = asyncHandler(async (req, res) => {
  const { itemId } = req.validated.params;

  const item = await MenuItem.findByIdAndUpdate(
    itemId,
    { $set: { isActive: false, isAvailable: false } },
    { new: true }
  );

  if (!item) {
    throw new ApiError(404, 'Menu item not found.');
  }

  return sendSuccess(res, {
    message: 'Menu item archived successfully.',
    data: { item },
  });
});
