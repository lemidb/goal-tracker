import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  milestoneSchema,
  type MilestoneFormData,
} from '../../schemas/milestone.schema';
import { useEffect } from 'react';
import type { Goal } from '../../types/domain';

interface MilestoneFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MilestoneFormData, goalId?: string) => Promise<void>;
  defaultValues?: Partial<MilestoneFormData>;
  title?: string;
  goals?: Goal[];
}

export function MilestoneForm({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  title = 'Add Milestone',
  goals,
}: MilestoneFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MilestoneFormData>({
    resolver: zodResolver(milestoneSchema),
    defaultValues: {
      title: '',
      target_date: null,
      status: 'pending',
      goal_id: null,
      ...defaultValues,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: '',
        target_date: null,
        status: 'pending',
        goal_id: null,
        ...defaultValues,
      });
    }
  }, [open, reset, defaultValues]);

  const handleClose = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  const onFormSubmit = async (data: MilestoneFormData) => {
    const { goal_id, ...rest } = data;
    await onSubmit(rest, goal_id ?? undefined);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-background border-border text-foreground shadow-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Define a key milestone.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 pt-2">
          {/* Goal selection if provided */}
          {goals && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Goal</label>
              <select
                {...register('goal_id', {
                  setValueAs: (v) => (v === '' ? null : v),
                })}
                className="w-full rounded-md bg-background border border-input text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              >
                <option value="">Select a goal</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
              {errors.goal_id && (
                <p className="text-red-400 text-xs">
                  {errors.goal_id.message as string}
                </p>
              )}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Title</label>
            <Input
              {...register('title')}
              placeholder="Milestone name"
            />
            {errors.title && (
              <p className="text-red-400 text-xs">{errors.title.message}</p>
            )}
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Status</label>
            <select
              {...register('status')}
              className="w-full rounded-md bg-background border border-input text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Target date */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Target date <span className="text-muted-foreground">(optional)</span>
            </label>
            <Input
              {...register('target_date', {
                setValueAs: (v) => (v === '' ? null : v),
              })}
              type="date"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => handleClose(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              {isSubmitting ? 'Saving…' : 'Save Milestone'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
