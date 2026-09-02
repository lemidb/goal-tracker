import { z } from 'zod';

export const taskSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(300, 'Title must be 300 characters or fewer'),
  due_date: z.string().nullable().optional(),
  status: z.enum(['todo', 'doing', 'done']),
  estimated_effort: z
    .number()
    .int()
    .min(1)
    .nullable()
    .optional(),
  goal_id: z.string().uuid().nullable().optional(),
  milestone_id: z.string().uuid().nullable().optional(),
});

export type TaskFormData = z.infer<typeof taskSchema>;
