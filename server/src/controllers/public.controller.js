import { Category } from '../models/Category.js';
import { MenuItem } from '../models/MenuItem.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { resolveActiveTableByToken } from '../services/table.service.js';
import { createPublicOrder, trackOrderByToken } from '../services/order.service.js';

export const getMenuByTableToken = asyncHandler(async (req, res) => {
  const { tableToken } = req.params;
  const table = await resolveActiveTableByToken(tableToken);

  const [categories, items] = await Promise.all([
    Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }),
    MenuItem.find({ isActive: true })
      .populate('category', 'name sortOrder isActive')
      .sort({ name: 1 }),
  ]);

  // Only include items whose category is active
  const activeItems = items.filter((item) => item.category && item.category.isActive);

  return sendSuccess(res, {
    message: 'Menu loaded successfully.',
    data: {
      table: { label: table.label, tableNumber: table.tableNumber },
      restaurant: {
        name: env.restaurant.name,
        address: env.restaurant.address,
        hours: env.restaurant.hours,
        contact: env.restaurant.contact,
        currency: env.restaurant.currency,
      },
      categories,
      items: activeItems,
    },
  });
});

export const placeOrder = asyncHandler(async (req, res) => {
  const idempotencyKey = req.get('Idempotency-Key') || req.validated.body.idempotencyKey || null;
  const result = await createPublicOrder(req.validated.body, idempotencyKey);

  return sendSuccess(res, {
    statusCode: result.duplicate ? 200 : 201,
    message: result.duplicate ? 'Order already submitted.' : 'Order placed successfully.',
    data: result,
  });
});

export const trackOrder = asyncHandler(async (req, res) => {
  const { trackingToken } = req.params;
  const result = await trackOrderByToken(trackingToken);

  return sendSuccess(res, {
    message: 'Order status fetched.',
    data: result,
  });
});
