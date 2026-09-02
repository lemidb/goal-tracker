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
    low: 'bg-blue-500',
    medium: 'bg-yellow-500',
    high: 'bg-red-500',
  };

  const statusColors = {
    active: 'bg-green-600',
    paused: 'bg-gray-600',
    completed: 'bg-blue-600',
    abandoned: 'bg-red-900',
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 hover:border-gray-700 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-1">{goal.title}</h3>
          {goal.description && (
            <p className="text-sm text-gray-400 line-clamp-2">{goal.description}</p>
          )}
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onEdit(goal)}
            className="text-blue-400 hover:text-blue-300 text-sm"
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
          <span className="px-2 py-1 rounded text-xs font-medium bg-gray-800 text-gray-300">
            {formatRelativeDate(goal.target_date)}
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-400">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
