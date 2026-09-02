-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types (enums)
CREATE TYPE goal_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE goal_status AS ENUM ('active', 'paused', 'completed', 'abandoned');
CREATE TYPE milestone_status AS ENUM ('pending', 'in_progress', 'done');
CREATE TYPE task_status AS ENUM ('todo', 'doing', 'done');

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Goals table
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  target_date DATE,
  priority goal_priority NOT NULL DEFAULT 'medium',
  status goal_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Milestones table
CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_date DATE,
  status milestone_status NOT NULL DEFAULT 'pending',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  goal_id UUID REFERENCES goals(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES milestones(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_date DATE,
  status task_status NOT NULL DEFAULT 'todo',
  estimated_effort INTEGER,
  is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
  recurrence_rule TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT task_parent_check CHECK (goal_id IS NOT NULL OR milestone_id IS NOT NULL)
);

-- Progress logs table (daily check-ins)
CREATE TABLE progress_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  note TEXT,
  mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 5),
  confidence_rating INTEGER CHECK (confidence_rating >= 1 AND confidence_rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, goal_id, date)
);

-- Progress log tasks junction table
CREATE TABLE progress_log_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  progress_log_id UUID NOT NULL REFERENCES progress_logs(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_goals_user_id ON goals(user_id);
CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_goals_category_id ON goals(category_id);
CREATE INDEX idx_milestones_goal_id ON milestones(goal_id);
CREATE INDEX idx_milestones_order_index ON milestones(order_index);
CREATE INDEX idx_tasks_goal_id ON tasks(goal_id);
CREATE INDEX idx_tasks_milestone_id ON tasks(milestone_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_progress_logs_user_id ON progress_logs(user_id);
CREATE INDEX idx_progress_logs_goal_id ON progress_logs(goal_id);
CREATE INDEX idx_progress_logs_date ON progress_logs(date);
CREATE INDEX idx_progress_log_tasks_progress_log_id ON progress_log_tasks(progress_log_id);
CREATE INDEX idx_progress_log_tasks_task_id ON progress_log_tasks(task_id);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_log_tasks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for categories
CREATE POLICY "Users can view their own categories" ON categories
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own categories" ON categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own categories" ON categories
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own categories" ON categories
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for goals
CREATE POLICY "Users can view their own goals" ON goals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own goals" ON goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals" ON goals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals" ON goals
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for milestones (via parent goal)
CREATE POLICY "Users can view milestones of their goals" ON milestones
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = milestones.goal_id
      AND goals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert milestones to their goals" ON milestones
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = milestones.goal_id
      AND goals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update milestones of their goals" ON milestones
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = milestones.goal_id
      AND goals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete milestones of their goals" ON milestones
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = milestones.goal_id
      AND goals.user_id = auth.uid()
    )
  );

-- RLS Policies for tasks (via parent goal or milestone)
CREATE POLICY "Users can view tasks of their goals" ON tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = tasks.goal_id
      AND goals.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM milestones
      JOIN goals ON goals.id = milestones.goal_id
      WHERE milestones.id = tasks.milestone_id
      AND goals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert tasks to their goals" ON tasks
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = tasks.goal_id
      AND goals.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM milestones
      JOIN goals ON goals.id = milestones.goal_id
      WHERE milestones.id = tasks.milestone_id
      AND goals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update tasks of their goals" ON tasks
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = tasks.goal_id
      AND goals.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM milestones
      JOIN goals ON goals.id = milestones.goal_id
      WHERE milestones.id = tasks.milestone_id
      AND goals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete tasks of their goals" ON tasks
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM goals
      WHERE goals.id = tasks.goal_id
      AND goals.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM milestones
      JOIN goals ON goals.id = milestones.goal_id
      WHERE milestones.id = tasks.milestone_id
      AND goals.user_id = auth.uid()
    )
  );

-- RLS Policies for progress_logs
CREATE POLICY "Users can view their own progress logs" ON progress_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress logs" ON progress_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress logs" ON progress_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own progress logs" ON progress_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for progress_log_tasks (via parent progress_log)
CREATE POLICY "Users can view their progress log tasks" ON progress_log_tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM progress_logs
      WHERE progress_logs.id = progress_log_tasks.progress_log_id
      AND progress_logs.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their progress log tasks" ON progress_log_tasks
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM progress_logs
      WHERE progress_logs.id = progress_log_tasks.progress_log_id
      AND progress_logs.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their progress log tasks" ON progress_log_tasks
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM progress_logs
      WHERE progress_logs.id = progress_log_tasks.progress_log_id
      AND progress_logs.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their progress log tasks" ON progress_log_tasks
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM progress_logs
      WHERE progress_logs.id = progress_log_tasks.progress_log_id
      AND progress_logs.user_id = auth.uid()
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_goals_updated_at
  BEFORE UPDATE ON goals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to seed default categories for new users
CREATE OR REPLACE FUNCTION seed_default_categories()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO categories (user_id, name, color) VALUES
    (NEW.id, 'Health', '#10b981'),
    (NEW.id, 'Career', '#3b82f6'),
    (NEW.id, 'Finance', '#f59e0b'),
    (NEW.id, 'Learning', '#8b5cf6'),
    (NEW.id, 'Personal', '#ec4899');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to seed categories on user creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION seed_default_categories();
