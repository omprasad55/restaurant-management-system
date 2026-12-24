import { Category } from '../models/Category.js';
import { MenuItem } from '../models/MenuItem.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
  const counts = await MenuItem.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const data = categories.map((cat) => ({
    ...cat.toJSON(),
    itemCount: countMap.get(String(cat._id)) || 0,
  }));

  return sendSuccess(res, { message: 'Categories fetched.', data: { categories: data } });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, sortOrder, isActive } = req.validated.body;
  const normalizedName = name.trim().toLowerCase();

  const existing = await Category.findOne({ normalizedName });
  if (existing) {
    throw new ApiError(409, `Category "${name}" already exists.`);
  }

  const category = await Category.create({ name, description, sortOrder, isActive });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Category created successfully.',
    data: { category },
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.validated.params;
  const updates = req.validated.body;

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  if (updates.name !== undefined) {
    const normalizedName = updates.name.trim().toLowerCase();
    const conflict = await Category.findOne({ normalizedName, _id: { $ne: category._id } });
    if (conflict) {
      throw new ApiError(409, `Category "${updates.name}" already exists.`);
    }
    category.name = updates.name;
  }
  if (updates.description !== undefined) category.description = updates.description;
  if (updates.sortOrder !== undefined) category.sortOrder = updates.sortOrder;
  if (updates.isActive !== undefined) category.isActive = updates.isActive;

  await category.save();

  return sendSuccess(res, {
    message: 'Category updated successfully.',
    data: { category },
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.validated.params;
  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const linkedItems = await MenuItem.countDocuments({ category: category._id, isActive: true });
  if (linkedItems > 0) {
    throw new ApiError(
      409,
      `Cannot delete category "${category.name}" because ${linkedItems} active menu item(s) still belong to it. Reassign or archive those items first.`
    );
  }

  await category.deleteOne();
  return sendSuccess(res, { message: 'Category deleted successfully.' });
});
