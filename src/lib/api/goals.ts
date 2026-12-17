import { supabase } from '../supabase';
import type { Goal } from '../../types/domain';
import type { GoalFormData } from '../../schemas/goal.schema';

export async function getGoals(): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select('*, categories:category_id(*), tasks(*), milestones(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map((goal: any) => ({
    ...goal,
    category: goal.categories || undefined,
    tasks: goal.tasks || [],
    milestones: goal.milestones || [],
  })) as Goal[];
}

export async function getGoalById(id: string): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .select('*, categories:category_id(*)')
    .eq('id', id)
    .single();

  if (error) throw error;
  if (!data) throw new Error('Goal not found');

  return {
    ...data,
    category: data.categories || undefined,
  } as Goal;
}

export async function createGoal(formData: GoalFormData): Promise<Goal> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('goals')
    .insert([
      {
        title: formData.title,
        description: formData.description,
        category_id: formData.category_id,
        target_date: formData.target_date || null,
        priority: formData.priority,
        status: formData.status,
        user_id: user.id,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data as Goal;
}

export async function updateGoal(id: string, formData: GoalFormData): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update({
      title: formData.title,
      description: formData.description,
      category_id: formData.category_id,
      target_date: formData.target_date || null,
      priority: formData.priority,
      status: formData.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Goal;
}

export async function deleteGoal(id: string): Promise<void> {
  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
