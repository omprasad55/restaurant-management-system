import { z } from 'zod';
import { ORDER_STATUSES } from '../models/Order.js';
import { objectIdSchema } from './common.schemas.js';

const selectedOptionInputSchema = z.object({
  groupName: z.string().trim().min(1).max(40),
  choiceName: z.string().trim().min(1).max(40),
});

export const createOrderSchema = z.object({
  tableToken: z
    .string()
    .trim()
    .min(1, 'Invalid table token.')
    .max(128)
    .refine((token) => /^table#[1-9]\d{0,3}$/i.test(token) || token.length >= 16, 'Invalid table token.'),
  customer: z.object({
    name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(60),
    note: z.string().trim().max(300).optional().default(''),
  }),
  items: z
    .array(
      z.object({
        menuItemId: objectIdSchema,
        quantity: z.number().int('Quantity must be a whole number.').min(1).max(20),
        selectedOptions: z.array(selectedOptionInputSchema).max(5).optional().default([]),
      })
    )
    .min(1, 'Cart cannot be empty.')
    .max(50, 'Too many line items in a single order.'),
  paymentMethod: z.literal('PAY_AT_COUNTER').optional().default('PAY_AT_COUNTER'),
  expectedTotal: z.number().finite().positive().optional(),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const updatePaymentStatusSchema = z.object({
  paymentStatus: z.enum(['UNPAID', 'PAID']),
});

export const orderListQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.')
    .optional(),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
