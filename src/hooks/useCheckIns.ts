import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getCheckIns, createCheckIn, getCheckInForDate } from '../lib/api/checkins';
import type { ProgressLog } from '../types/domain';
import type { CheckInFormData } from '../schemas/checkin.schema';

export function useCheckIns(goalId?: string) {
  const [checkIns, setCheckIns] = useState<ProgressLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCheckIns();
  }, [goalId]);

  const loadCheckIns = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCheckIns(goalId);
      setCheckIns(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load check-ins';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const submitCheckIn = async (data: CheckInFormData) => {
    try {
      const newCheckIn = await createCheckIn(data);
      setCheckIns((prev) => {
        const filtered = prev.filter(
          (c) => !(c.goal_id === data.goal_id && c.date === data.date)
        );
        return [newCheckIn, ...filtered];
      });
      toast.success('Check-in saved');
      return newCheckIn;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save check-in';
      toast.error(message);
      throw err;
    }
  };

  const getCheckInFor = async (goalId: string, date: string) => {
    try {
      return await getCheckInForDate(goalId, date);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load check-in';
      toast.error(message);
      return null;
    }
  };

  return {
    checkIns,
    loading,
    error,
    submitCheckIn,
    getCheckInFor,
    reload: loadCheckIns,
  };
}
