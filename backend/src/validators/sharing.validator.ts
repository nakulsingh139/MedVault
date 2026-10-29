import { z } from 'zod';

export const grantAccessSchema = z.object({
  doctor_email: z.string().email('Invalid doctor email').toLowerCase().trim(),
  expires_at: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
});

export const revokeAccessSchema = z.object({
  access_id: z.number().int().positive(),
});

export type GrantAccessInput = z.infer<typeof grantAccessSchema>;
export type RevokeAccessInput = z.infer<typeof revokeAccessSchema>;
