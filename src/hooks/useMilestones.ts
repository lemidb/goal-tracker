import { useCallback, useEffect, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import type { Milestone } from '../types/domain';
import type { MilestoneFormData } from '../schemas/milestone.schema';
import {
  getMilestonesByGoal,
  createMilestone,
  updateMilestone,
  deleteMilestone,
  reorderMilestones,
} from '../lib/api/milestones';

export function useMilestones(goalId: string) {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMilestones = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getMilestonesByGoal(goalId);
      setMilestones(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load milestones');
    } finally {
      setLoading(false);
    }
  }, [goalId]);

  useEffect(() => {
    if (goalId) fetchMilestones();
  }, [goalId, fetchMilestones]);

  const addMilestone = useCallback(
    async (formData: MilestoneFormData): Promise<Milestone> => {
      const created = await createMilestone(goalId, formData);
      setMilestones((prev) => [...prev, created]);
      return created;
    },
    [goalId]
  );

  const editMilestone = useCallback(
    async (id: string, formData: MilestoneFormData): Promise<Milestone> => {
      const updated = await updateMilestone(id, formData);
      setMilestones((prev) => prev.map((m) => (m.id === id ? updated : m)));
      return updated;
    },
    []
  );

  const removeMilestone = useCallback(async (id: string): Promise<void> => {
    await deleteMilestone(id);
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  }, []);

  /** Optimistically reorder locally, then persist to DB. */
  const reorder = useCallback(
    async (activeId: string, overId: string): Promise<void> => {
      setMilestones((prev) => {
        const oldIndex = prev.findIndex((m) => m.id === activeId);
        const newIndex = prev.findIndex((m) => m.id === overId);
        if (oldIndex === -1 || newIndex === -1) return prev;
        return arrayMove(prev, oldIndex, newIndex);
      });

      // Persist after state update; get fresh order from updated state
      setMilestones((prev) => {
        const ids = prev.map((m) => m.id);
        reorderMilestones(goalId, ids).catch(() => {
          // On failure, refetch to restore server state
          fetchMilestones();
        });
        return prev;
      });
    },
    [goalId, fetchMilestones]
  );

  return {
    milestones,
    loading,
    error,
    addMilestone,
    editMilestone,
    removeMilestone,
    reorder,
    refetch: fetchMilestones,
  };
}
