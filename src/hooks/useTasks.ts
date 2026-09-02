import { useCallback, useEffect, useState } from 'react';
import type { Task, TaskStatus } from '../types/domain';
import type { TaskFormData } from '../schemas/task.schema';
import {
  getTasksByGoal,
  createTask,
  updateTask,
  deleteTask,
} from '../lib/api/tasks';

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: 'doing',
  doing: 'done',
  done: 'todo',
};

export function useTasks(goalId: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTasksByGoal(goalId);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [goalId]);

  useEffect(() => {
    if (goalId) fetchTasks();
  }, [goalId, fetchTasks]);

  const addTask = useCallback(async (formData: TaskFormData): Promise<Task> => {
    const created = await createTask(formData);
    setTasks((prev) => [...prev, created]);
    return created;
  }, []);

  const editTask = useCallback(
    async (id: string, formData: Partial<TaskFormData>): Promise<Task> => {
      const updated = await updateTask(id, formData);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      return updated;
    },
    []
  );

  const removeTask = useCallback(async (id: string): Promise<void> => {
    await deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /** Cycle task status: todo → doing → done → todo (optimistic). */
  const cycleStatus = useCallback(
    async (id: string): Promise<void> => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;

      const nextStatus = NEXT_STATUS[task.status];

      // Optimistic update
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
      );

      try {
        await updateTask(id, { status: nextStatus });
      } catch {
        // Rollback on error
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: task.status } : t))
        );
      }
    },
    [tasks]
  );

  return {
    tasks,
    loading,
    error,
    addTask,
    editTask,
    removeTask,
    cycleStatus,
    refetch: fetchTasks,
  };
}
