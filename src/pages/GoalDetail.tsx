import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeftIcon,
  PlusIcon,
  FlagIcon,
} from '@heroicons/react/24/outline';
import { useGoal } from '../hooks/useGoals';
import { useMilestones } from '../hooks/useMilestones';
import { useTasks } from '../hooks/useTasks';
import { MilestoneItem } from '../components/milestones/MilestoneItem';
import { MilestoneForm } from '../components/milestones/MilestoneForm';
import { TaskItem } from '../components/tasks/TaskItem';
import { TaskForm } from '../components/tasks/TaskForm';
import { calculateGoalProgress, formatRelativeDate } from '../lib/utils';
import type { MilestoneFormData } from '../schemas/milestone.schema';
import type { TaskFormData } from '../schemas/task.schema';

const priorityColors: Record<string, string> = {
  low: 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-300',
  medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  high: 'bg-red-500/10 text-red-500 border-red-500/20',
};

const statusColors: Record<string, string> = {
  active: 'bg-green-500/10 text-green-500 border-green-500/20',
  paused: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  completed: 'bg-lime-500/10 text-lime-700 border-lime-500/20 dark:text-lime-300',
  abandoned: 'bg-red-500/10 text-red-500 border-red-500/20',
};

export function GoalDetail() {
  const { id } = useParams<{ id: string }>();
  const goalId = id ?? '';

  const { goal, loading: goalLoading, error: goalError } = useGoal(goalId);
  const {
    milestones,
    loading: milestonesLoading,
    addMilestone,
    editMilestone,
    removeMilestone,
    reorder,
  } = useMilestones(goalId);
  const {
    tasks,
    loading: tasksLoading,
    addTask,
    editTask,
    removeTask,
    cycleStatus,
  } = useTasks(goalId);

  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [showAddGoalTask, setShowAddGoalTask] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const goalLevelTasks = tasks.filter((t) => t.milestone_id === null);
  const tasksByMilestone = (milestoneId: string) =>
    tasks.filter((t) => t.milestone_id === milestoneId);

  const progress = calculateGoalProgress(tasks);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    await reorder(String(active.id), String(over.id));
  };

  const handleAddMilestone = async (data: MilestoneFormData) => {
    await addMilestone(data);
    setShowAddMilestone(false);
  };

  const handleAddGoalTask = async (data: TaskFormData) => {
    await addTask({ ...data, goal_id: goalId, milestone_id: null });
    setShowAddGoalTask(false);
  };

  if (goalLoading) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-8 w-32 bg-muted" />
          <Skeleton className="h-12 w-2/3 bg-muted" />
          <Skeleton className="h-4 w-full bg-muted" />
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-16 bg-muted rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (goalError || !goal) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <FlagIcon className="w-12 h-12 text-muted-foreground/40 mx-auto" />
          <p className="text-muted-foreground">{goalError ?? 'Goal not found.'}</p>
          <Link to="/goals">
            <Button variant="outline">Back to Goals</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Back link */}
        <Link
          to="/goals"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Goals
        </Link>

        {/* Goal header */}
        <div className="space-y-3">
          <div className="flex items-start gap-3 flex-wrap">
            <h1 className="text-3xl font-bold tracking-tight flex-1">
              {goal.title}
            </h1>
          </div>

          {goal.description && (
            <p className="text-muted-foreground leading-relaxed">{goal.description}</p>
          )}

          {/* Badges row */}
          <div className="flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className={`text-xs ${priorityColors[goal.priority]}`}
            >
              {goal.priority} priority
            </Badge>
            <Badge
              variant="outline"
              className={`text-xs ${statusColors[goal.status]}`}
            >
              {goal.status}
            </Badge>
            {goal.target_date && (
              <Badge
                variant="outline"
                className="text-xs border-border text-muted-foreground"
              >
                Due {formatRelativeDate(goal.target_date)}
              </Badge>
            )}
          </div>

          {/* Progress bar */}
          {tasks.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {tasks.filter((t) => t.status === 'done').length} of{' '}
                {tasks.length} tasks done
              </p>
            </div>
          )}
        </div>

        {/* Milestones */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Milestones</h2>
            <Button
              size="sm"
              className="h-8 font-medium transition hover:-translate-y-0.5 hover:opacity-90"
              onClick={() => setShowAddMilestone(true)}
            >
              <PlusIcon className="w-4 h-4 mr-1" />
              Add Milestone
            </Button>
          </div>

          {milestonesLoading ? (
            <div className="space-y-2">
              {[1, 2].map((n) => (
                <Skeleton key={n} className="h-12 bg-muted rounded-lg" />
              ))}
            </div>
          ) : milestones.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No milestones yet — add one to break your goal into phases.
              </p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={milestones.map((m) => m.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {milestones.map((milestone) => (
                    <MilestoneItem
                      key={milestone.id}
                      milestone={milestone}
                      tasks={tasksByMilestone(milestone.id)}
                      goalId={goalId}
                      onEdit={async (id, data) => { await editMilestone(id, data); }}
                      onDelete={removeMilestone}
                      onAddTask={async (data) => { await addTask(data); }}
                      onCycleTaskStatus={cycleStatus}
                      onEditTask={async (id, data) => { await editTask(id, data); }}
                      onDeleteTask={removeTask}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </section>

        {/* Goal-level Tasks */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Standalone Tasks
              {goalLevelTasks.length > 0 && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({goalLevelTasks.filter((t) => t.status === 'done').length}/
                  {goalLevelTasks.length})
                </span>
              )}
            </h2>
            <Button
              size="sm"
              variant="outline"
              className="h-8"
              onClick={() => setShowAddGoalTask(true)}
            >
              <PlusIcon className="w-4 h-4 mr-1" />
              Add Task
            </Button>
          </div>

          <div className="rounded-lg border border-border bg-card px-3 py-2">
            {tasksLoading ? (
              <div className="space-y-2 py-1">
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-8 bg-muted rounded" />
                ))}
              </div>
            ) : goalLevelTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-3 px-1">
                No standalone tasks — add one or attach tasks to a milestone above.
              </p>
            ) : (
              <div className="space-y-0.5 py-1">
                {goalLevelTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onCycleStatus={cycleStatus}
                    onEdit={async (id, data) => { await editTask(id, data); }}
                    onDelete={removeTask}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Dialogs */}
      <MilestoneForm
        open={showAddMilestone}
        onOpenChange={setShowAddMilestone}
        onSubmit={handleAddMilestone}
        title="New Milestone"
      />

      <TaskForm
        open={showAddGoalTask}
        onOpenChange={setShowAddGoalTask}
        onSubmit={handleAddGoalTask}
        hiddenDefaults={{ goal_id: goalId, milestone_id: null }}
        title="New Standalone Task"
      />
    </div>
  );
}
