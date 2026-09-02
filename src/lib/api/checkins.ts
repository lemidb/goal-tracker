import { supabase } from '../supabase';
import type { ProgressLog } from '../../types/domain';
import type { CheckInFormData } from '../../schemas/checkin.schema';

export async function getCheckIns(goalId?: string): Promise<ProgressLog[]> {
  let query = supabase
    .from('progress_logs')
    .select('*, completed_tasks:progress_log_tasks(task_id)')
    .order('date', { ascending: false });

  if (goalId) {
    query = query.eq('goal_id', goalId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data.map((log) => ({
    ...log,
    completed_tasks: log.completed_tasks?.map((t: { task_id: string }) => ({ id: t.task_id })) as any,
  }));
}

export async function getCheckInForDate(
  goalId: string,
  date: string
): Promise<ProgressLog | null> {
  const { data, error } = await supabase
    .from('progress_logs')
    .select('*, completed_tasks:progress_log_tasks(task_id)')
    .eq('goal_id', goalId)
    .eq('date', date)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    ...data,
    completed_tasks: data.completed_tasks?.map((t: { task_id: string }) => ({ id: t.task_id })) as any,
  };
}

export async function createCheckIn(data: CheckInFormData): Promise<ProgressLog> {
  const { completed_task_ids, ...logData } = data;

  // Get current user ID
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error('Not authenticated');

  // Upsert progress log (handles UNIQUE constraint on user_id, goal_id, date)
  const { data: log, error: logError } = await supabase
    .from('progress_logs')
    .upsert({ ...logData, user_id: user.id }, { onConflict: 'user_id,goal_id,date' })
    .select()
    .single();

  if (logError) throw logError;

  // Delete existing task links for this log, then insert new ones
  if (completed_task_ids && completed_task_ids.length > 0) {
    await supabase
      .from('progress_log_tasks')
      .delete()
      .eq('progress_log_id', log.id);

    const taskLinks = completed_task_ids.map((task_id) => ({
      progress_log_id: log.id,
      task_id,
    }));

    const { error: linkError } = await supabase
      .from('progress_log_tasks')
      .insert(taskLinks);

    if (linkError) throw linkError;
  } else {
    // Clear all task links if none selected
    await supabase
      .from('progress_log_tasks')
      .delete()
      .eq('progress_log_id', log.id);
  }

  return log;
}
