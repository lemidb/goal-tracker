import { z } from 'zod';

export const checkinSchema = z.object({
  goal_id: z.string().uuid(),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
  note: z.string().optional(),
  mood_rating: z.number().int().min(1).max(5),
  confidence_rating: z.number().int().min(1).max(5),
  completed_task_ids: z.array(z.string().uuid()).optional(),
});

export type CheckInFormData = z.infer<typeof checkinSchema>;
