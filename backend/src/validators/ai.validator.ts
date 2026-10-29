import { z } from 'zod';

export const aiChatSchema = z.object({
  message: z.string().min(1, 'Message is required').max(2000).trim(),
  conversation_id: z.string().optional(),
});

export const aiConsentSchema = z.object({
  ai_consent: z.boolean(),
});

export type AIChatInput = z.infer<typeof aiChatSchema>;
export type AIConsentInput = z.infer<typeof aiConsentSchema>;
