import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import type { Task, Milestone } from '../types/domain';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircleIcon, ClockIcon, PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';
import { formatRelativeDate } from '../lib/utils';
import { TaskForm } from '../components/tasks/TaskForm';
import { useGoals } from '../hooks/useGoals';
import { createTask, updateTask, deleteTask } from '../lib/api/tasks';
import type { TaskFormData } from '../schemas/task.schema';

type TaskWithGoal = Task & { goal?: { id: string; title: string } };

const NEXT_STATUS: Record<Task['status'], Task['status']> = {
  todo: 'doing',
  doing: 'done',
  done: 'todo',
};

export function TasksPage() {
  const [tasks, setTasks] = useState<TaskWithGoal[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const { goals } = useGoals();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskWithGoal | null>(null);

  const fetchTasksAndMilestones = async () => {
    try {
      setLoading(true);
      const [tasksRes, milestonesRes] = await Promise.all([
        supabase
          .from('tasks')
          .select('*, goal:goals(id, title)')
          .order('created_at', { ascending: false }),
        supabase
          .from('milestones')
          .select('*')
      ]);

      if (tasksRes.error) throw new Error(tasksRes.error.message);
      if (milestonesRes.error) throw new Error(milestonesRes.error.message);

      setTasks((tasksRes.data ?? []) as TaskWithGoal[]);
      setMilestones((milestonesRes.data ?? []) as Milestone[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksAndMilestones();
  }, []);

  const handleAddTask = async (formData: TaskFormData) => {
    try {
      await createTask(formData);
      setShowAddForm(false);
      await fetchTasksAndMilestones();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create task');
    }
  };

  const handleEditTaskSubmit = async (formData: TaskFormData) => {
    if (!editingTask) return;
    try {
      await updateTask(editingTask.id, formData);
      setEditingTask(null);
      await fetchTasksAndMilestones();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update task');
    }
  };

  const handleDeleteTask = async (id: string) => {
    toast('Delete this task?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          try {
            await deleteTask(id);
            await fetchTasksAndMilestones();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to delete task');
          }
        },
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  const cycleStatus = async (task: TaskWithGoal) => {
    const nextStatus = NEXT_STATUS[task.status];
    // Optimistic Update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    try {
      await updateTask(task.id, { status: nextStatus });
      await fetchTasksAndMilestones();
    } catch (err) {
      // Rollback
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t))
      );
      toast.error(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const filtered = filterStatus === 'all'
    ? tasks
    : tasks.filter((t) => t.status === filterStatus);

  const statusIcon = (status: Task['status']) => {
    if (status === 'done') return <CheckCircleSolid className="w-4 h-4 text-lime-600 dark:text-lime-300" />;
    if (status === 'doing') return <ClockIcon className="w-4 h-4 text-yellow-500" />;
    return <CheckCircleIcon className="w-4 h-4 text-muted-foreground/50" />;
  };

  const statusClass = (status: Task['status']) => {
    if (status === 'done') return 'text-muted-foreground line-through opacity-70';
    if (status === 'doing') return 'text-foreground';
    return 'text-muted-foreground';
  };

  const done = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'doing').length;
  const todo = tasks.filter((t) => t.status === 'todo').length;

  return (
    <div className="relative isolate min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-lime-500/[0.035] blur-[120px] dark:bg-lime-400/[0.05]" />
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Workspace / Execution</p>
            <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-[2rem]">Tasks</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Keep the next small, meaningful step in sight.</p>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            className="flex min-h-10 items-center gap-2 font-semibold shadow-sm transition hover:-translate-y-0.5"
          >
            <PlusIcon className="w-5 h-5" />
            Add Task
          </Button>
        </div>

        {/* Summary cards */}
        {!loading && tasks.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <Card className="bg-card border-border">
              <CardContent className="px-2 pt-4 pb-4 text-center sm:px-4">
                <p className="text-2xl font-semibold tabular-nums text-muted-foreground">{todo}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-xs">To Do</p>
              </CardContent>
            </Card>
            <Card className="relative border border-border/70 bg-card/80 shadow-sm before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/80">
              <CardContent className="px-2 pt-4 pb-4 text-center sm:px-4">
                <p className="text-2xl font-semibold tabular-nums text-amber-600 dark:text-amber-300">{inProgress}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-xs">In Progress</p>
              </CardContent>
            </Card>
            <Card className="relative border border-border/70 bg-card/80 shadow-sm before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/80">
              <CardContent className="px-2 pt-4 pb-4 text-center sm:px-4">
                <p className="text-2xl font-semibold tabular-nums text-lime-700 dark:text-lime-300">{done}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-xs">Done</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filter */}
        <Card className="relative rounded-2xl border border-border/70 bg-card/80 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/80">
          <CardContent className="pt-5 sm:pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger aria-label="Filter by status" className="sm:w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="doing">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
              <span className="flex min-h-10 items-center text-sm tabular-nums text-muted-foreground">
                Showing {filtered.length} of {tasks.length} tasks
              </span>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <Skeleton key={n} className="h-12 bg-muted rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 py-20 text-center">
            <CheckCircleIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-lg font-medium">No tasks found</p>
            <p className="text-muted-foreground/60 text-sm mt-1">
              Open a goal and add tasks or milestones to see them here.
            </p>
          </div>
        ) : (
          <Card className="relative rounded-2xl border border-border/70 bg-card/80 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/85">
            <CardContent className="px-3 pt-4 pb-2 sm:px-4">
              <div className="space-y-0.5">
                {filtered.map((task) => (
                  <div
                    key={task.id}
                    className="group flex flex-wrap items-center gap-2.5 rounded-xl border-b border-border/50 px-1 py-3 transition-colors last:border-b-0 hover:bg-accent/35 sm:flex-nowrap sm:gap-3 sm:px-2"
                  >
                    <button
                      type="button"
                      onClick={() => cycleStatus(task)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition hover:scale-105 hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                      aria-label={`Cycle status (current: ${task.status})`}
                    >
                      {statusIcon(task.status)}
                    </button>
                    <span className={`min-w-[calc(100%-3rem)] flex-1 text-sm leading-5 sm:min-w-0 ${statusClass(task.status)}`}>
                      {task.title}
                    </span>
                    <div className="ml-10 flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:ml-0 sm:flex-initial sm:flex-nowrap">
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
                      {task.goal && (
                        <Link
                          to={`/goals/${task.goal.id}`}
                          className="max-w-36 truncate rounded text-xs text-lime-700 hover:text-lime-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-lime-300 dark:hover:text-lime-200"
                        >
                          {task.goal.title}
                        </Link>
                      )}
                      {/* Action buttons (only visible on hover) */}
                      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-accent"
                          onClick={() => setEditingTask(task)}
                          aria-label="Edit task"
                        >
                          <PencilIcon className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label="Delete task"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {goals && (
        <>
          <TaskForm
            open={showAddForm}
            onOpenChange={setShowAddForm}
            onSubmit={handleAddTask}
            title="New Task"
            goals={goals}
            milestones={milestones}
          />

          {editingTask && (
            <TaskForm
              open={!!editingTask}
              onOpenChange={(open) => !open && setEditingTask(null)}
              onSubmit={handleEditTaskSubmit}
              title="Edit Task"
              goals={goals}
              milestones={milestones}
              defaultValues={{
                title: editingTask.title,
                status: editingTask.status,
                due_date: editingTask.due_date,
                estimated_effort: editingTask.estimated_effort,
                goal_id: editingTask.goal_id,
                milestone_id: editingTask.milestone_id,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
