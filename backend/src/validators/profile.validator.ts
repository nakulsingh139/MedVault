import { z } from 'zod';

export const updateProfileSchema = z.object({
  blood_group: z
    .enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    .optional()
    .nullable(),
  allergies: z.array(z.string().max(255)).optional(),
  medical_conditions: z.array(z.string().max(255)).optional(),
  current_medications: z.array(z.string().max(255)).optional(),
  height: z.number().min(30).max(300).optional().nullable(),
  weight: z.number().min(1).max(500).optional().nullable(),
  organ_donor: z.boolean().optional(),
  notes: z.string().max(5000).optional().nullable(),
});

export const updateUserSchema = z.object({
  full_name: z.string().min(2).max(255).trim().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s-()]{7,20}$/, 'Invalid phone number format')
    .optional()
    .nullable(),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
  ai_consent: z.boolean().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
