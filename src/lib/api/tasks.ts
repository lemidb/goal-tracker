import { supabase } from '../supabase';
import type { Task } from '../../types/domain';
import type { TaskFormData } from '../../schemas/task.schema';

export async function getTasksByGoal(goalId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('goal_id', goalId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return data as Task[];
}

export async function createTask(formData: TaskFormData): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      title: formData.title,
      due_date: formData.due_date ?? null,
      status: formData.status,
      estimated_effort: formData.estimated_effort ?? null,
      goal_id: formData.goal_id ?? null,
      milestone_id: formData.milestone_id ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Task;
}

export async function updateTask(
  id: string,
  formData: Partial<TaskFormData>
): Promise<Task> {
  const updates: Record<string, unknown> = {};

  if (formData.title !== undefined) updates.title = formData.title;
  if (formData.due_date !== undefined) updates.due_date = formData.due_date;
  if (formData.status !== undefined) updates.status = formData.status;
  if (formData.estimated_effort !== undefined)
    updates.estimated_effort = formData.estimated_effort;
  if (formData.goal_id !== undefined) updates.goal_id = formData.goal_id;
  if (formData.milestone_id !== undefined)
    updates.milestone_id = formData.milestone_id;

  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Task;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
