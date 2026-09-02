export type Priority = 'low' | 'medium' | 'high';
export type GoalStatus = 'active' | 'paused' | 'completed' | 'abandoned';
export type MilestoneStatus = 'pending' | 'in_progress' | 'done';
export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  category?: Category;
  target_date: string | null;
  priority: Priority;
  status: GoalStatus;
  created_at: string;
  updated_at: string;
  milestones?: Milestone[];
  tasks?: Task[];
}

export interface Milestone {
  id: string;
  goal_id: string;
  title: string;
  target_date: string | null;
  status: MilestoneStatus;
  order_index: number;
  created_at: string;
  tasks?: Task[];
}

export interface Task {
  id: string;
  goal_id: string | null;
  milestone_id: string | null;
  title: string;
  due_date: string | null;
  status: TaskStatus;
  estimated_effort: number | null;
  is_recurring: boolean;
  recurrence_rule: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProgressLog {
  id: string;
  user_id: string;
  goal_id: string;
  date: string;
  note: string | null;
  mood_rating: number;
  confidence_rating: number;
  created_at: string;
  completed_tasks?: Task[];
}
