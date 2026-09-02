import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import type { Task, Milestone } from '../types/domain';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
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
    if (status === 'done') return <CheckCircleSolid className="w-4 h-4 text-green-500" />;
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
    <div className="p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Tasks</h1>
            <p className="text-muted-foreground mt-1">All tasks across your goals</p>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-1.5"
          >
            <PlusIcon className="w-5 h-5" />
            Add Task
          </Button>
        </div>

        {/* Summary cards */}
        {!loading && tasks.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            <Card className="bg-card border-border">
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-2xl font-bold text-muted-foreground">{todo}</p>
                <p className="text-xs text-muted-foreground mt-0.5">To Do</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-2xl font-bold text-yellow-500">{inProgress}</p>
                <p className="text-xs text-muted-foreground mt-0.5">In Progress</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-2xl font-bold text-green-500">{done}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Done</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filter */}
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground focus:outline-none w-[160px]"
              >
                <option value="all">All Status</option>
                <option value="todo">To Do</option>
                <option value="doing">In Progress</option>
                <option value="done">Done</option>
              </select>
              <span className="flex items-center text-sm text-muted-foreground">
                {filtered.length} task{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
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
          <div className="text-center py-20 bg-card border border-border rounded-lg">
            <CheckCircleIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-lg font-medium">No tasks found</p>
            <p className="text-muted-foreground/60 text-sm mt-1">
              Open a goal and add tasks or milestones to see them here.
            </p>
          </div>
        ) : (
          <Card className="bg-card border-border">
            <CardContent className="pt-4 pb-2 px-3">
              <div className="space-y-0.5">
                {filtered.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 py-1.5 px-1 rounded-md hover:bg-accent/40 transition-colors group"
                  >
                    <button
                      type="button"
                      onClick={() => cycleStatus(task)}
                      className="cursor-pointer hover:scale-105 transition-transform"
                      aria-label={`Cycle status (current: ${task.status})`}
                    >
                      {statusIcon(task.status)}
                    </button>
                    <span className={`flex-1 text-sm ${statusClass(task.status)}`}>
                      {task.title}
                    </span>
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
                      {task.goal && (
                        <Link
                          to={`/goals/${task.goal.id}`}
                          className="text-xs text-blue-500 hover:text-blue-400 hover:underline hidden group-hover:block"
                        >
                          {task.goal.title}
                        </Link>
                      )}
                      {/* Action buttons (only visible on hover) */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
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
