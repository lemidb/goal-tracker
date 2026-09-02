import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Bars3Icon,
  PencilIcon,
  TrashIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import type { Milestone, Task } from '../../types/domain';
import type { MilestoneFormData } from '../../schemas/milestone.schema';
import type { TaskFormData } from '../../schemas/task.schema';
import { formatRelativeDate } from '../../lib/utils';
import { MilestoneForm } from './MilestoneForm';
import { TaskItem } from '../tasks/TaskItem';
import { TaskForm } from '../tasks/TaskForm';

interface MilestoneItemProps {
  milestone: Milestone;
  tasks: Task[];
  goalId: string;
  onEdit: (id: string, data: MilestoneFormData) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onAddTask: (data: TaskFormData) => Promise<void>;
  onCycleTaskStatus: (id: string) => Promise<void>;
  onEditTask: (id: string, data: Partial<TaskFormData>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

const milestoneStatusConfig = {
  pending: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
  in_progress: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  done: 'bg-green-500/10 text-green-500 border-green-500/20',
} as const;

const milestoneStatusLabel = {
  pending: 'Pending',
  in_progress: 'In progress',
  done: 'Done',
} as const;

export function MilestoneItem({
  milestone,
  tasks,
  goalId,
  onEdit,
  onDelete,
  onAddTask,
  onCycleTaskStatus,
  onEditTask,
  onDeleteTask,
}: MilestoneItemProps) {
  const [expanded, setExpanded] = useState(true);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: milestone.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const handleEdit = async (data: MilestoneFormData) => {
    await onEdit(milestone.id, data);
    setShowEditDialog(false);
  };

  const handleDelete = () => {
    toast('Delete this milestone and all its tasks?', {
      action: {
        label: 'Delete',
        onClick: () => onDelete(milestone.id),
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  const handleAddTask = async (data: TaskFormData) => {
    await onAddTask({
      ...data,
      goal_id: goalId,
      milestone_id: milestone.id,
    });
    setShowAddTask(false);
  };

  const editDefaults: Partial<MilestoneFormData> = {
    title: milestone.title,
    target_date: milestone.target_date ?? undefined,
    status: milestone.status,
  };

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="rounded-lg border border-border bg-card hover:border-muted-foreground/30 transition-colors"
      >
        {/* Header row */}
        <div className="flex items-center gap-2 px-3 py-2.5 group">
          {/* Drag handle */}
          <button
            type="button"
            className="text-muted-foreground/40 hover:text-muted-foreground cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
          >
            <Bars3Icon className="w-4 h-4" />
          </button>

          {/* Expand/collapse */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-muted-foreground hover:text-foreground flex-shrink-0"
            aria-label={expanded ? 'Collapse' : 'Expand'}
          >
            {expanded ? (
              <ChevronDownIcon className="w-4 h-4" />
            ) : (
              <ChevronRightIcon className="w-4 h-4" />
            )}
          </button>

          {/* Title + badges */}
          <div className="flex-1 flex items-center gap-2 min-w-0">
            <span className="text-sm font-medium text-foreground truncate">
              {milestone.title}
            </span>
            <Badge
              variant="outline"
              className={`text-xs flex-shrink-0 py-0 h-5 ${milestoneStatusConfig[milestone.status]}`}
            >
              {milestoneStatusLabel[milestone.status]}
            </Badge>
            {milestone.target_date && (
              <Badge
                variant="outline"
                className="text-xs flex-shrink-0 py-0 h-5 border-border text-muted-foreground"
              >
                {formatRelativeDate(milestone.target_date)}
              </Badge>
            )}
            {tasks.length > 0 && (
              <span className="text-xs text-muted-foreground/70 flex-shrink-0">
                {doneCount}/{tasks.length}
              </span>
            )}
          </div>

          {/* Action buttons — visible on hover */}
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-accent"
              onClick={() => setShowEditDialog(true)}
              aria-label="Edit milestone"
            >
              <PencilIcon className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
              onClick={handleDelete}
              aria-label="Delete milestone"
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Task list */}
        {expanded && (
          <div className="pb-2 px-3 border-t border-border">
            <div className="pt-1 space-y-0.5">
              {tasks.length === 0 && (
                <p className="text-xs text-muted-foreground py-2 pl-1">No tasks yet</p>
              )}
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onCycleStatus={onCycleTaskStatus}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-1 h-7 text-xs text-muted-foreground hover:text-foreground hover:bg-accent pl-1"
              onClick={() => setShowAddTask(true)}
            >
              <PlusIcon className="w-3.5 h-3.5 mr-1" />
              Add task
            </Button>
          </div>
        )}
      </div>

      <MilestoneForm
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSubmit={handleEdit}
        defaultValues={editDefaults}
        title="Edit Milestone"
      />

      <TaskForm
        open={showAddTask}
        onOpenChange={setShowAddTask}
        onSubmit={handleAddTask}
        hiddenDefaults={{ goal_id: goalId, milestone_id: milestone.id }}
        title={`Add Task to "${milestone.title}"`}
      />
    </>
  );
}
