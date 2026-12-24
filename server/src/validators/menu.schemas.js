import { z } from 'zod';
import { objectIdSchema, optionalHttpUrlSchema } from './common.schemas.js';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters.').max(60),
  description: z.string().trim().max(200).optional().default(''),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    description: z.string().trim().max(200).optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, { message: 'At least one field is required.' });

const optionGroupSchema = z.object({
  name: z.string().trim().min(1).max(40),
  required: z.boolean().optional().default(false),
  choices: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        priceDelta: z.coerce.number().finite().min(0).max(100000),
      })
    )
    .min(1, 'Each option group must have at least one choice.'),
});

export const createMenuItemSchema = z.object({
  name: z.string().trim().min(2, 'Item name must be at least 2 characters.').max(80),
  description: z.string().trim().max(300).optional().default(''),
  price: z.coerce
    .number()
    .finite('Price must be a finite number.')
    .positive('Price must be greater than zero.')
    .max(1000000),
  categoryId: objectIdSchema,
  imageUrl: optionalHttpUrlSchema,
  isAvailable: z.boolean().optional().default(true),
  prepTimeMinutes: z.coerce.number().int().min(1).max(240).nullable().optional().default(null),
  optionGroups: z.array(optionGroupSchema).max(5).optional().default([]),
});

export const updateMenuItemSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().max(300).optional(),
    price: z.coerce.number().finite().positive().max(1000000).optional(),
    categoryId: objectIdSchema.optional(),
    imageUrl: optionalHttpUrlSchema.optional(),
    isAvailable: z.boolean().optional(),
    isActive: z.boolean().optional(),
    prepTimeMinutes: z.coerce.number().int().min(1).max(240).nullable().optional(),
    optionGroups: z.array(optionGroupSchema).max(5).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, { message: 'At least one field is required.' });

export const availabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export const menuQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
  category: z.string().trim().optional(),
  availability: z.enum(['all', 'available', 'unavailable']).optional(),
  includeArchived: z.enum(['true', 'false']).optional(),
});
