import { z } from 'zod';

export const milestoneSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or fewer'),
  target_date: z
    .string()
    .nullable()
    .optional(),
  status: z.enum(['pending', 'in_progress', 'done']),
  goal_id: z.string().uuid().nullable().optional(),
});

export type MilestoneFormData = z.infer<typeof milestoneSchema>;
