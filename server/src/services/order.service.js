import mongoose from 'mongoose';
import { MenuItem } from '../models/MenuItem.js';
import { Order } from '../models/Order.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { createOpaqueToken, generateOrderNumber, hashToken } from '../utils/generateToken.js';
import { resolveActiveTableByToken } from './table.service.js';
import { calculateOrderPricing, toMinorUnits } from './pricing.service.js';
import { assertValidStatusTransition, getAllowedNextStatuses } from './order-status.service.js';

export async function createPublicOrder(input, idempotencyKeyHeader = null) {
  const table = await resolveActiveTableByToken(input.tableToken);
  const rawIdempotencyKey = (idempotencyKeyHeader || input.idempotencyKey || '').trim() || null;

  // Idempotency guard against accidental double-clicks/retries
  if (rawIdempotencyKey) {
    const existing = await Order.findOne({
      table: table._id,
      idempotencyKey: rawIdempotencyKey,
    }).select('orderNumber tableLabelSnapshot status total subtotal tax currency items createdAt');

    if (existing) {
      return {
        orderNumber: existing.orderNumber,
        trackingToken: null, // raw secret is only returned on initial creation
        tableLabel: existing.tableLabelSnapshot,
        status: existing.status,
        subtotal: existing.subtotal,
        tax: existing.tax,
        total: existing.total,
        currency: existing.currency,
        items: existing.items,
        duplicate: true,
      };
    }
  }

  const uniqueIds = [...new Set(input.items.map((line) => String(line.menuItemId)))];
  for (const id of uniqueIds) {
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid menu item identifier.', [
        { field: 'items', message: `Invalid menu item ID: ${id}` },
      ]);
    }
  }

  const menuDocs = await MenuItem.find({ _id: { $in: uniqueIds } });
  const menuItemMap = new Map(menuDocs.map((doc) => [String(doc._id), doc]));

  // Server calculates authoritative prices (ignores any client-supplied totals/unit prices)
  const priced = calculateOrderPricing(input.items, menuItemMap, { taxRate: 0 });

  // Optional price-change safety check if client sent its displayed estimate
  if (typeof input.expectedTotal === 'number' && Number.isFinite(input.expectedTotal)) {
    if (toMinorUnits(input.expectedTotal) !== toMinorUnits(priced.total)) {
      throw new ApiError(
        409,
        'Menu prices have changed since you added items to your cart. Please review the updated total and submit again.',
        [
          {
            field: 'total',
            message: `Updated total is ${priced.total.toFixed(2)} ${env.restaurant.currency}.`,
          },
        ]
      );
    }
  }

  const { token: trackingToken, hash: trackingTokenHash } = createOpaqueToken(24);
  const orderNumber = generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    trackingTokenHash,
    idempotencyKey: rawIdempotencyKey,
    table: table._id,
    tableLabelSnapshot: table.label,
    customer: {
      name: input.customer.name.trim(),
      note: (input.customer.note || '').trim(),
    },
    items: priced.items,
    subtotal: priced.subtotal,
    tax: priced.tax,
    total: priced.total,
    currency: env.restaurant.currency,
    paymentMethod: 'PAY_AT_COUNTER',
    paymentStatus: 'UNPAID',
    status: 'PENDING',
    statusHistory: [{ status: 'PENDING', changedAt: new Date(), changedBy: null }],
  });

  return {
    orderNumber: order.orderNumber,
    trackingToken,
    tableLabel: order.tableLabelSnapshot,
    status: order.status,
    subtotal: order.subtotal,
    tax: order.tax,
    total: order.total,
    currency: order.currency,
    items: order.items,
    createdAt: order.createdAt,
  };
}

/**
 * Public order tracking using opaque tracking token.
 * Never returns customer name, notes, or internal identifiers.
 */
export async function trackOrderByToken(rawTrackingToken) {
  if (!rawTrackingToken || typeof rawTrackingToken !== 'string' || rawTrackingToken.length < 16) {
    throw new ApiError(404, 'Order tracking link not found.');
  }

  const tokenHash = hashToken(rawTrackingToken);
  const order = await Order.findOne({ trackingTokenHash: tokenHash }).select(
    'orderNumber tableLabelSnapshot status total currency paymentStatus updatedAt createdAt'
  );

  if (!order) {
    throw new ApiError(404, 'Order tracking link not found.');
  }

  return {
    orderNumber: order.orderNumber,
    tableLabel: order.tableLabelSnapshot,
    status: order.status,
    total: order.total,
    currency: order.currency,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export async function updateOrderStatus(orderId, nextStatus, userId) {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  assertValidStatusTransition(order.status, nextStatus);

  order.status = nextStatus;
  order.statusHistory.push({
    status: nextStatus,
    changedAt: new Date(),
    changedBy: userId || null,
  });

  await order.save();

  return {
    ...order.toJSON(),
    allowedNextStatuses: getAllowedNextStatuses(order.status),
  };
}

export async function updateOrderPaymentStatus(orderId, paymentStatus) {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const order = await Order.findByIdAndUpdate(
    orderId,
    { $set: { paymentStatus } },
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  return {
    ...order.toJSON(),
    allowedNextStatuses: getAllowedNextStatuses(order.status),
  };
}
