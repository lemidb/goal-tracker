import { supabase } from '../supabase';
import type { Milestone } from '../../types/domain';
import type { MilestoneFormData } from '../../schemas/milestone.schema';

export async function getMilestonesByGoal(goalId: string): Promise<Milestone[]> {
  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .eq('goal_id', goalId)
    .order('order_index', { ascending: true });

  if (error) throw new Error(error.message);
  return data as Milestone[];
}

export async function createMilestone(
  goalId: string,
  formData: MilestoneFormData
): Promise<Milestone> {
  // Place the new milestone at the end by using the current max order_index + 1
  const { data: existing } = await supabase
    .from('milestones')
    .select('order_index')
    .eq('goal_id', goalId)
    .order('order_index', { ascending: false })
    .limit(1)
    .single();

  const nextIndex = existing ? (existing.order_index as number) + 1 : 0;

  const { data, error } = await supabase
    .from('milestones')
    .insert({
      goal_id: goalId,
      title: formData.title,
      target_date: formData.target_date ?? null,
      status: formData.status,
      order_index: nextIndex,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Milestone;
}

export async function updateMilestone(
  id: string,
  formData: Partial<MilestoneFormData>
): Promise<Milestone> {
  const { data, error } = await supabase
    .from('milestones')
    .update({
      title: formData.title,
      target_date: formData.target_date ?? null,
      status: formData.status,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Milestone;
}

export async function deleteMilestone(id: string): Promise<void> {
  const { error } = await supabase.from('milestones').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/** Persist a new ordering by updating each row's order_index to its position in `ids`. */
export async function reorderMilestones(
  _goalId: string,
  ids: string[]
): Promise<void> {
  await Promise.all(
    ids.map((id, index) =>
      supabase
        .from('milestones')
        .update({ order_index: index })
        .eq('id', id)
        .then(({ error }) => {
          if (error) throw new Error(error.message);
        })
    )
  );
}
