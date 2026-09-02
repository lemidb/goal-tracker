import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ClockIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';
import type { Task } from '../../types/domain';
import { formatRelativeDate } from '../../lib/utils';
import { TaskForm } from './TaskForm';
import type { TaskFormData } from '../../schemas/task.schema';

interface TaskItemProps {
  task: Task;
  onCycleStatus: (id: string) => Promise<void>;
  onEdit: (id: string, data: Partial<TaskFormData>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const statusConfig = {
  todo: {
    icon: (
      <span className="w-5 h-5 rounded-full border-2 border-muted-foreground/50 flex-shrink-0" />
    ),
    label: 'To do',
    className: 'text-muted-foreground',
  },
  doing: {
    icon: (
      <ClockIcon className="w-5 h-5 text-yellow-500 flex-shrink-0" />
    ),
    label: 'In progress',
    className: 'text-foreground',
  },
  done: {
    icon: (
      <CheckCircleSolid className="w-5 h-5 text-green-500 flex-shrink-0" />
    ),
    label: 'Done',
    className: 'text-muted-foreground line-through opacity-70',
  },
};

export function TaskItem({ task, onCycleStatus, onEdit, onDelete }: TaskItemProps) {
  const [showEdit, setShowEdit] = useState(false);
  const [cycling, setCycling] = useState(false);

  const { icon, className } = statusConfig[task.status];

  const handleCycle = async () => {
    if (cycling) return;
    setCycling(true);
    try {
      await onCycleStatus(task.id);
    } finally {
      setCycling(false);
    }
  };

  const handleEdit = async (data: TaskFormData) => {
    await onEdit(task.id, data);
    setShowEdit(false);
  };

  const handleDelete = () => {
    toast('Delete this task?', {
      action: {
        label: 'Delete',
        onClick: () => onDelete(task.id),
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  const defaultValues: Partial<TaskFormData> = {
    title: task.title,
    due_date: task.due_date ?? undefined,
    status: task.status,
    estimated_effort: task.estimated_effort ?? undefined,
    goal_id: task.goal_id ?? undefined,
    milestone_id: task.milestone_id ?? undefined,
  };

  return (
    <>
      <div className="flex items-center gap-3 group py-1.5 px-1 rounded-md hover:bg-accent/40 transition-colors">
        {/* Status cycle button */}
        <button
          type="button"
          onClick={handleCycle}
          disabled={cycling}
          className="flex-shrink-0 cursor-pointer hover:scale-105 transition-transform disabled:opacity-50"
          aria-label={`Cycle status (current: ${task.status})`}
        >
          {icon}
        </button>

        {/* Title */}
        <span className={`flex-1 text-sm ${className}`}>{task.title}</span>

        {/* Badges */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {task.due_date && (
            <Badge
              variant="outline"
              className="text-xs border-border text-muted-foreground py-0 h-5"
            >
              {formatRelativeDate(task.due_date)}
            </Badge>
          )}
          {task.estimated_effort != null && (
            <Badge
              variant="outline"
              className="text-xs border-border text-muted-foreground py-0 h-5"
            >
              {task.estimated_effort}m
            </Badge>
          )}
        </div>

        {/* Actions — visible on hover */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-accent"
            onClick={() => setShowEdit(true)}
            aria-label="Edit task"
          >
            <PencilIcon className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
            onClick={handleDelete}
            aria-label="Delete task"
          >
            <TrashIcon className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <TaskForm
        open={showEdit}
        onOpenChange={setShowEdit}
        onSubmit={handleEdit}
        defaultValues={defaultValues}
        title="Edit Task"
      />
    </>
  );
}
