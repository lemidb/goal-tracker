import type { Goal } from '../../types/domain';
import { formatRelativeDate, calculateGoalProgress } from '../../lib/utils';

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
}

export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const progress = calculateGoalProgress(goal.tasks);

  const priorityColors = {
    low: 'bg-slate-500',
    medium: 'bg-yellow-500',
    high: 'bg-red-500',
  };

  const statusColors = {
    active: 'bg-green-600',
    paused: 'bg-gray-600',
    completed: 'bg-cyan-600',
    abandoned: 'bg-red-900',
  };

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-6 text-card-foreground shadow-sm transition hover:border-primary/25 hover:shadow-lg">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="mb-1 text-lg font-semibold text-foreground">{goal.title}</h3>
          {goal.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">{goal.description}</p>
          )}
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onEdit(goal)}
            className="text-sm text-primary hover:opacity-80"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(goal.id)}
            className="text-red-400 hover:text-red-300 text-sm"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`px-2 py-1 rounded text-xs font-medium text-white ${priorityColors[goal.priority]}`}>
          {goal.priority}
        </span>
        <span className={`px-2 py-1 rounded text-xs font-medium text-white ${statusColors[goal.status]}`}>
          {goal.status}
        </span>
        {goal.category && (
          <span
            className="px-2 py-1 rounded text-xs font-medium text-white"
            style={{ backgroundColor: goal.category.color }}
          >
            {goal.category.name}
          </span>
        )}
        {goal.target_date && (
          <span className="rounded border border-border bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground">
            {formatRelativeDate(goal.target_date)}
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-2 rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
