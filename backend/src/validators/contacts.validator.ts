import { z } from 'zod';

export const createContactSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255).trim(),
  relationship: z.string().min(1, 'Relationship is required').max(100).trim(),
  phone: z
    .string()
    .min(7, 'Phone number must be at least 7 digits')
    .max(20)
    .regex(/^\+?[\d\s-()]+$/, 'Invalid phone number format'),
  is_primary: z.boolean().optional().default(false),
});

export const updateContactSchema = z.object({
  name: z.string().min(1).max(255).trim().optional(),
  relationship: z.string().min(1).max(100).trim().optional(),
  phone: z
    .string()
    .min(7)
    .max(20)
    .regex(/^\+?[\d\s-()]+$/, 'Invalid phone number format')
    .optional(),
  is_primary: z.boolean().optional(),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
