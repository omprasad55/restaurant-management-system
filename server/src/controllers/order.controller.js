import { Order } from '../models/Order.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { getDayBoundsInTimezone } from '../utils/dateRange.js';
import { getAllowedNextStatuses } from '../services/order-status.service.js';
import { updateOrderPaymentStatus, updateOrderStatus } from '../services/order.service.js';

export const listOrders = asyncHandler(async (req, res) => {
  const { status, date, page = 1, limit = 20 } = req.validated.query || {};
  const filter = {};

  if (status) {
    filter.status = status;
  }
  if (date) {
    const { start, end } = getDayBoundsInTimezone(date, env.restaurant.timezone);
    filter.createdAt = { $gte: start, $lte: end };
  }

  const skip = (page - 1) * limit;

  const [orders, totalCount] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  const enriched = orders.map((o) => ({
    ...o.toJSON(),
    allowedNextStatuses: getAllowedNextStatuses(o.status),
  }));

  return sendSuccess(res, {
    message: 'Orders fetched.',
    data: {
      orders: enriched,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / limit)),
      },
    },
  });
});

export const getOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.validated.params;
  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  return sendSuccess(res, {
    message: 'Order details fetched.',
    data: {
      order: {
        ...order.toJSON(),
        allowedNextStatuses: getAllowedNextStatuses(order.status),
      },
    },
  });
});

export const changeOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.validated.params;
  const { status } = req.validated.body;

  const updated = await updateOrderStatus(orderId, status, req.user._id);
  return sendSuccess(res, {
    message: `Order status updated to ${status}.`,
    data: { order: updated },
  });
});

export const changePaymentStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.validated.params;
  const { paymentStatus } = req.validated.body;

  const updated = await updateOrderPaymentStatus(orderId, paymentStatus);
  return sendSuccess(res, {
    message: `Payment status updated to ${paymentStatus}.`,
    data: { order: updated },
  });
});
