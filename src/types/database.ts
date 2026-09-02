export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          color: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string;
          created_at?: string;
        };
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          category_id: string | null;
          target_date: string | null;
          priority: 'low' | 'medium' | 'high';
          status: 'active' | 'paused' | 'completed' | 'abandoned';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          category_id?: string | null;
          target_date?: string | null;
          priority?: 'low' | 'medium' | 'high';
          status?: 'active' | 'paused' | 'completed' | 'abandoned';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          category_id?: string | null;
          target_date?: string | null;
          priority?: 'low' | 'medium' | 'high';
          status?: 'active' | 'paused' | 'completed' | 'abandoned';
          created_at?: string;
          updated_at?: string;
        };
      };
      milestones: {
        Row: {
          id: string;
          goal_id: string;
          title: string;
          target_date: string | null;
          status: 'pending' | 'in_progress' | 'done';
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          goal_id: string;
          title: string;
          target_date?: string | null;
          status?: 'pending' | 'in_progress' | 'done';
          order_index: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          goal_id?: string;
          title?: string;
          target_date?: string | null;
          status?: 'pending' | 'in_progress' | 'done';
          order_index?: number;
          created_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          goal_id: string | null;
          milestone_id: string | null;
          title: string;
          due_date: string | null;
          status: 'todo' | 'doing' | 'done';
          estimated_effort: number | null;
          is_recurring: boolean;
          recurrence_rule: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          goal_id?: string | null;
          milestone_id?: string | null;
          title: string;
          due_date?: string | null;
          status?: 'todo' | 'doing' | 'done';
          estimated_effort?: number | null;
          is_recurring?: boolean;
          recurrence_rule?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          goal_id?: string | null;
          milestone_id?: string | null;
          title?: string;
          due_date?: string | null;
          status?: 'todo' | 'doing' | 'done';
          estimated_effort?: number | null;
          is_recurring?: boolean;
          recurrence_rule?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      progress_logs: {
        Row: {
          id: string;
          user_id: string;
          goal_id: string;
          date: string;
          note: string | null;
          mood_rating: number;
          confidence_rating: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          goal_id: string;
          date: string;
          note?: string | null;
          mood_rating: number;
          confidence_rating: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          goal_id?: string;
          date?: string;
          note?: string | null;
          mood_rating?: number;
          confidence_rating?: number;
          created_at?: string;
        };
      };
      progress_log_tasks: {
        Row: {
          id: string;
          progress_log_id: string;
          task_id: string;
        };
        Insert: {
          id?: string;
          progress_log_id: string;
          task_id: string;
        };
        Update: {
          id?: string;
          progress_log_id?: string;
          task_id?: string;
        };
      };
    };
  };
}
