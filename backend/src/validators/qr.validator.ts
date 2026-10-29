import { z } from 'zod';

export const qrTokenParamSchema = z.object({
  token: z
    .string()
    .min(32, 'Invalid QR token')
    .max(128, 'Invalid QR token')
    .regex(/^[a-f0-9]+$/, 'Invalid QR token format'),
});

export const qrToggleSchema = z.object({
  is_active: z.boolean(),
});

export type QRTokenParam = z.infer<typeof qrTokenParamSchema>;
export type QRToggleInput = z.infer<typeof qrToggleSchema>;
