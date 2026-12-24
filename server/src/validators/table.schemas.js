import { z } from 'zod';

export const createTableSchema = z.object({
  label: z.string().trim().min(2, 'Table label is required.').max(40),
  tableNumber: z.coerce .number().int().min(1).max(9999),
});

export const updateTableSchema = z
  .object({
    label: z.string().trim().min(2).max(40).optional(),
    tableNumber: z.coerce.number().int().min(1).max(9999).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, { message: 'At least one field is required.' });

export const tableActiveSchema = z.object({
  isActive: z.boolean(),
});
