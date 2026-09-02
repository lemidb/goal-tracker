import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getCheckIns } from '../lib/api/checkins';

export function useStreak() {
  const [streak, setStreak] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStreak();
  }, []);

  const loadStreak = async () => {
    try {
      setLoading(true);
      const logs = await getCheckIns();

      if (logs.length === 0) {
        setStreak(0);
        return;
      }

      const sortedDates = logs
        .map(log => new Date(log.date))
        .sort((a, b) => b.getTime() - a.getTime());

      let currentStreak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = 0; i < sortedDates.length; i++) {
        const checkDate = new Date(sortedDates[i]);
        checkDate.setHours(0, 0, 0, 0);

        const expectedDate = new Date(today);
        expectedDate.setDate(today.getDate() - currentStreak);
        expectedDate.setHours(0, 0, 0, 0);

        if (checkDate.getTime() === expectedDate.getTime()) {
          currentStreak++;
        } else {
          break;
        }
      }

      setStreak(currentStreak);
    } catch (err) {
      toast.error('Failed to calculate streak');
      setStreak(0);
    } finally {
      setLoading(false);
    }
  };

  return { streak, loading, reload: loadStreak };
}
