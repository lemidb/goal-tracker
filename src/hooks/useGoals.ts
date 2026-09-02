import { useState, useEffect } from 'react';
import { getGoals, getGoalById, createGoal, updateGoal, deleteGoal } from '../lib/api/goals';
import type { Goal } from '../types/domain';
import type { GoalFormData } from '../schemas/goal.schema';

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getGoals();
      setGoals(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const addGoal = async (formData: GoalFormData): Promise<Goal> => {
    const newGoal = await createGoal(formData);
    setGoals((prev) => [newGoal, ...prev]);
    return newGoal;
  };

  const editGoal = async (id: string, formData: GoalFormData): Promise<Goal> => {
    const updatedGoal = await updateGoal(id, formData);
    setGoals((prev) =>
      prev.map((goal) => (goal.id === id ? updatedGoal : goal))
    );
    return updatedGoal;
  };

  const removeGoal = async (id: string): Promise<void> => {
    await deleteGoal(id);
    setGoals((prev) => prev.filter((goal) => goal.id !== id));
  };

  return {
    goals,
    loading,
    error,
    refetch: fetchGoals,
    addGoal,
    editGoal,
    removeGoal,
  };
}

export function useGoal(id: string) {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGoal = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getGoalById(id);
        setGoal(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch goal');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchGoal();
    }
  }, [id]);

  return { goal, loading, error };
}
