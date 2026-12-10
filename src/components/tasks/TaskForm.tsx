import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema, type TaskFormData } from '../../schemas/task.schema';
import { useEffect } from 'react';
import type { Goal, Milestone } from '../../types/domain';

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
  defaultValues?: Partial<TaskFormData>;
  /** Hidden defaults passed directly (not shown as form fields) */
  hiddenDefaults?: { goal_id?: string | null; milestone_id?: string | null };
  title?: string;
  goals?: Goal[];
  milestones?: Milestone[];
}

export function TaskForm({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  hiddenDefaults,
  title = 'Add Task',
  goals,
  milestones,
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      due_date: null,
      status: 'todo',
      estimated_effort: null,
      goal_id: null,
      milestone_id: null,
      ...defaultValues,
    },
  });

  const selectedGoalId = useWatch({
    control,
    name: 'goal_id',
  });

  // Filter milestones based on selected goal
  const filteredMilestones = milestones && selectedGoalId
    ? milestones.filter((m) => m.goal_id === selectedGoalId)
    : [];

  // Reset milestone if goal changes and current milestone is not in the filtered list
  useEffect(() => {
    if (selectedGoalId) {
      const isValid = filteredMilestones.some((m) => m.id === control._defaultValues.milestone_id);
      if (!isValid) {
        setValue('milestone_id', null);
      }
    } else {
      setValue('milestone_id', null);
    }
  }, [selectedGoalId, setValue]);

  useEffect(() => {
    if (open) {
      reset({
        title: '',
        due_date: null,
        status: 'todo',
        estimated_effort: null,
        goal_id: null,
        milestone_id: null,
        ...defaultValues,
      });
    }
  }, [open, reset, defaultValues]);

  const handleClose = (v: boolean) => {
    if (!v) reset();
    onOpenChange(v);
  };

  const onFormSubmit = async (data: TaskFormData) => {
    await onSubmit({
      ...data,
      goal_id: hiddenDefaults?.goal_id !== undefined ? hiddenDefaults.goal_id : data.goal_id,
      milestone_id: hiddenDefaults?.milestone_id !== undefined ? hiddenDefaults.milestone_id : data.milestone_id,
    });
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-background border-border text-foreground shadow-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Fill in the task details below.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 pt-2">
          {/* Goal selection if provided */}
          {goals && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Goal</label>
              <Controller
                control={control}
                name="goal_id"
                render={({ field }) => (
                  <Select
                    value={field.value ?? 'none'}
                    onValueChange={(value) => field.onChange(value === 'none' ? null : value)}
                  >
                    <SelectTrigger aria-label="Goal">
                      <SelectValue placeholder="No Goal (Standalone)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Goal (Standalone)</SelectItem>
                      {goals.map((g) => (
                        <SelectItem key={g.id} value={g.id}>
                          {g.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.goal_id && (
                <p className="text-red-400 text-xs">
                  {errors.goal_id.message as string}
                </p>
              )}
            </div>
          )}

          {/* Milestone selection if provided and a goal is selected */}
          {goals && milestones && selectedGoalId && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Milestone</label>
              <Controller
                control={control}
                name="milestone_id"
                render={({ field }) => (
                  <Select
                    value={field.value ?? 'none'}
                    onValueChange={(value) => field.onChange(value === 'none' ? null : value)}
                  >
                    <SelectTrigger aria-label="Milestone">
                      <SelectValue placeholder="No Milestone (Goal level)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Milestone (Goal level)</SelectItem>
                      {filteredMilestones.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.milestone_id && (
                <p className="text-red-400 text-xs">
                  {errors.milestone_id.message as string}
                </p>
              )}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Title</label>
            <Input
              {...register('title')}
              placeholder="What needs to be done?"
            />
            {errors.title && (
              <p className="text-red-400 text-xs">{errors.title.message}</p>
            )}
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Status</label>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger aria-label="Status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">To do</SelectItem>
                    <SelectItem value="doing">In progress</SelectItem>
                    <SelectItem value="done">Done</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Due date */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Due date <span className="text-muted-foreground">(optional)</span>
            </label>
            <Input
              {...register('due_date', {
                setValueAs: (v) => (v === '' ? null : v),
              })}
              type="date"
            />
          </div>

          {/* Estimated effort */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Estimated effort{' '}
              <span className="text-muted-foreground">(minutes, optional)</span>
            </label>
            <Input
              {...register('estimated_effort', {
                setValueAs: (v) => (v === '' || isNaN(Number(v)) ? null : Number(v)),
              })}
              type="number"
              min={1}
              placeholder="e.g. 30"
            />
            {errors.estimated_effort && (
              <p className="text-red-400 text-xs">
                {errors.estimated_effort.message as string}
              </p>
            )}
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
              className="flex-1 font-medium transition hover:-translate-y-0.5 hover:opacity-90"
            >
              {isSubmitting ? 'Saving…' : 'Save Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
