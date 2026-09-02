import { z } from 'zod';

export const goalSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(1000, 'Description too long').optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  target_date: z.string().optional().nullable(),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['active', 'paused', 'completed', 'abandoned']),
});

export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name too long'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'),
});

export type GoalFormData = z.infer<typeof goalSchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;
