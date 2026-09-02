import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGoals } from '../hooks/useGoals';
import { useStreak } from '../hooks/useStreak';
import { calculateGoalProgress, formatRelativeDate } from '../lib/utils';
import {
  FlagIcon,
  FireIcon,
  ChartBarIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Dashboard() {
  const { goals, loading: goalsLoading } = useGoals();
  const { streak, loading: streakLoading } = useStreak();

  const activeGoals = goals.filter((g) => g.status === 'active');
  const allTasks = goals.flatMap((g) => g.tasks || []);
  const overallProgress = calculateGoalProgress(allTasks);

  const upcomingDeadlines = goals
    .filter((g) => g.target_date && g.status === 'active')
    .map((g) => ({
      ...g,
      daysUntil: Math.ceil(
        (new Date(g.target_date!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      ),
    }))
    .filter((g) => g.daysUntil >= 0 && g.daysUntil <= 14)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  if (goalsLoading || streakLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48 bg-muted" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-32 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Goals */}
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-100 dark:bg-blue-950">
              <FlagIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Goals</p>
              <p className="text-2xl font-bold">{activeGoals.length}</p>
            </div>
          </div>
        </Card>

        {/* Overall Progress */}
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-100 dark:bg-green-950">
              <ChartBarIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Overall Progress</p>
              <p className="text-2xl font-bold">{overallProgress}%</p>
            </div>
          </div>
        </Card>

        {/* Streak */}
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-orange-100 dark:bg-orange-950">
              <FireIcon className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Streak</p>
              <p className="text-2xl font-bold">{streak} days</p>
            </div>
          </div>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-100 dark:bg-purple-950">
              <CalendarDaysIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Due Soon</p>
              <p className="text-2xl font-bold">{upcomingDeadlines.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Upcoming Deadlines List */}
      {upcomingDeadlines.length > 0 && (
        <Card className="p-5">
          <h2 className="text-lg font-semibold mb-4">Upcoming Deadlines (Next 14 Days)</h2>
          <div className="space-y-3">
            {upcomingDeadlines.map((goal) => (
              <div
                key={goal.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{goal.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatRelativeDate(goal.target_date!)}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={`ml-3 ${
                    goal.daysUntil <= 3
                      ? 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800'
                      : goal.daysUntil <= 7
                      ? 'bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'
                      : 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                  }`}
                >
                  {goal.daysUntil === 0
                    ? 'Today'
                    : goal.daysUntil === 1
                    ? '1 day'
                    : `${goal.daysUntil} days`}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Progress Charts */}
      {activeGoals.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeGoals.slice(0, 4).map((goal) => {
            const goalTasks = goal.tasks || [];
            const progress = calculateGoalProgress(goalTasks);

            return (
              <Card key={goal.id} className="p-5">
                <h3 className="font-semibold mb-4 truncate">{goal.title}</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={[{ name: 'Current', progress }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                    <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="progress"
                      stroke="hsl(217 91% 60%)"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(217 91% 60%)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
                <p className="text-sm text-muted-foreground text-center mt-2">
                  {progress}% Complete ({goalTasks.filter(t => t.status === 'done').length}/{goalTasks.length} tasks)
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {activeGoals.length === 0 && (
        <Card className="p-8 text-center">
          <FlagIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className="text-lg font-semibold mb-2">No Active Goals</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Start by creating your first goal to begin tracking your progress.
          </p>
        </Card>
      )}
    </div>
  );
}
