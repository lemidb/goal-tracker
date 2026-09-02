import { supabase } from '../supabase';
import type { Category } from '../../types/domain';
import type { CategoryFormData } from '../../schemas/goal.schema';

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw error;
  return data as Category[];
}

export async function createCategory(formData: CategoryFormData): Promise<Category> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not found');

  const { data, error } = await supabase
    .from('categories')
    .insert([
      {
        name: formData.name,
        color: formData.color,
        user_id: user.id
      }
    ])
    .select()
    .single();

  if (error) throw error;
  return data as Category;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
