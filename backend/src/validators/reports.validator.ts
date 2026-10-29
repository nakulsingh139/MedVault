import { z } from 'zod';

export const createReportSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255).trim(),
  report_type: z
    .enum([
      'blood_test',
      'xray',
      'mri',
      'ct_scan',
      'ultrasound',
      'ecg',
      'pathology',
      'prescription',
      'discharge_summary',
      'vaccination',
      'other',
    ])
    .default('other'),
  lab_name: z.string().max(255).optional().nullable(),
  report_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
});

export const updateReportSchema = z.object({
  title: z.string().min(1).max(255).trim().optional(),
  report_type: z
    .enum([
      'blood_test',
      'xray',
      'mri',
      'ct_scan',
      'ultrasound',
      'ecg',
      'pathology',
      'prescription',
      'discharge_summary',
      'vaccination',
      'other',
    ])
    .optional(),
  lab_name: z.string().max(255).optional().nullable(),
  report_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
});

export const reportQuerySchema = z.object({
  type: z.string().optional(),
  search: z.string().optional(),
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('10'),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
export type ReportQueryInput = z.infer<typeof reportQuerySchema>;
