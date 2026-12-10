import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  Check,
  CircleAlert,
  Flame,
  Flag,
  ListChecks,
  Target,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useGoals } from '../hooks/useGoals';
import { useStreak } from '../hooks/useStreak';
import { calculateGoalProgress, formatRelativeDate } from '../lib/utils';
import { useThemeStore } from '../stores/themeStore';
import type { Goal } from '../types/domain';

type MetricTone = 'lime' | 'cyan' | 'orange' | 'violet' | 'rose';

const metricTones: Record<MetricTone, { icon: string; glow: string; bar: string }> = {
  lime: {
    icon: 'border-lime-400/20 bg-lime-400/10 text-lime-700 dark:text-lime-300',
    glow: 'bg-lime-400/[0.08]',
    bar: 'bg-lime-500 dark:bg-lime-300',
  },
  cyan: {
    icon: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-700 dark:text-cyan-300',
    glow: 'bg-cyan-400/[0.08]',
    bar: 'bg-cyan-500 dark:bg-cyan-300',
  },
  orange: {
    icon: 'border-orange-400/20 bg-orange-400/10 text-orange-700 dark:text-orange-300',
    glow: 'bg-orange-400/[0.08]',
    bar: 'bg-orange-500 dark:bg-orange-300',
  },
  violet: {
    icon: 'border-violet-400/20 bg-violet-400/10 text-violet-700 dark:text-violet-300',
    glow: 'bg-violet-400/[0.08]',
    bar: 'bg-violet-500 dark:bg-violet-300',
  },
  rose: {
    icon: 'border-rose-400/20 bg-rose-400/10 text-rose-700 dark:text-rose-300',
    glow: 'bg-rose-400/[0.08]',
    bar: 'bg-rose-500 dark:bg-rose-300',
  },
};

interface MetricCardProps {
  label: string;
  value: number;
  unit?: string;
  detail: string;
  icon: LucideIcon;
  tone: MetricTone;
  progress?: number;
}

function MetricCard({ label, value, unit, detail, icon: Icon, tone, progress }: MetricCardProps) {
  const colors = metricTones[tone];

  return (
    <Card className="group relative min-h-[148px] justify-between rounded-2xl border border-border/70 bg-card/80 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.06)] transition duration-200 before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg dark:bg-[#111a24]/85 dark:shadow-[0_12px_36px_rgba(0,0,0,0.16)]">
      <div aria-hidden="true" className={`pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-3xl ${colors.glow}`} />
      <div className="relative flex items-center justify-between gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${colors.icon}`}>
          <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
          {label}
        </span>
      </div>
      <div className="relative mt-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-baseline gap-1.5 text-[2rem] font-semibold leading-none tracking-[-0.05em] text-foreground">
            <span className="tabular-nums">{value}</span>
            {unit && <span className="text-sm font-medium tracking-normal text-muted-foreground">{unit}</span>}
          </p>
          <p className="mt-2 truncate text-xs tabular-nums text-muted-foreground">{detail}</p>
        </div>
        {progress !== undefined ? (
          <span className={`mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/70 ${colors.icon}`} aria-hidden="true">
            <Activity className="h-4 w-4" />
          </span>
        ) : (
          <span className="mb-1 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" aria-hidden="true" />
        )}
      </div>
      {progress !== undefined && (
        <div
          role="progressbar"
          aria-label="Overall goal progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="relative mt-4 h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${colors.bar}`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </Card>
  );
}

interface GoalProgressCardProps {
  goal: Goal;
  chartGrid: string;
  chartAxis: string;
  tooltipSurface: string;
  tooltipText: string;
}

function GoalProgressCard({ goal, chartGrid, chartAxis, tooltipSurface, tooltipText }: GoalProgressCardProps) {
  const tasks = goal.tasks ?? [];
  const completedTasks = tasks.filter((task) => task.status === 'done').length;
  const progress = calculateGoalProgress(tasks);
  const nextTask = tasks.find((task) => task.status !== 'done');
  const milestones = goal.milestones ?? [];
  const completedMilestones = milestones.filter((milestone) => milestone.status === 'done').length;
  const chartData = Array.from({ length: 5 }, (_, step) => ({
    step,
    progress: Math.round(progress * (step / 4) ** 1.12),
  }));
  const gradientId = `goal-progress-${goal.id}`;

  return (
    <Card className="relative min-w-0 rounded-2xl border border-border/70 bg-card/80 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.06)] transition duration-200 before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent hover:border-primary/20 hover:shadow-lg dark:bg-[#111a24]/85 dark:shadow-[0_12px_36px_rgba(0,0,0,0.16)] sm:p-6">
      <div className="flex min-w-0 items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-500 shadow-[0_0_10px_rgba(163,230,53,0.7)] dark:bg-lime-300" />
            <span className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {goal.category?.name ?? 'Goal progress'}
            </span>
          </div>
          <h3 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {goal.title}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-lime-600/15 bg-lime-500/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-lime-800 dark:border-lime-300/15 dark:bg-lime-300/[0.08] dark:text-lime-200">
          <Zap aria-hidden="true" className="h-3 w-3" />
          Active
        </span>
      </div>

      <div className="mt-4 h-[190px] w-full" role="img" aria-label={`${goal.title}: ${progress}% complete`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                <stop offset="92%" stopColor="var(--primary)" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={chartGrid} strokeDasharray="3 5" />
            <XAxis
              dataKey="step"
              type="number"
              domain={[0, 4]}
              ticks={[4]}
              tickFormatter={() => 'Current'}
              axisLine={false}
              tickLine={false}
              className="tabular-nums"
              tick={{ fill: chartAxis, fontSize: 10 }}
              tickMargin={10}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              axisLine={false}
              tickLine={false}
              className="tabular-nums"
              tick={{ fill: chartAxis, fontSize: 10 }}
              tickFormatter={(value: number) => `${value}`}
              width={34}
            />
            <Tooltip
              cursor={{ stroke: chartAxis, strokeDasharray: '3 4' }}
              contentStyle={{
                backgroundColor: tooltipSurface,
                border: `1px solid ${chartGrid}`,
                borderRadius: '12px',
                color: tooltipText,
                boxShadow: '0 12px 30px rgba(0,0,0,0.18)',
                fontSize: '12px',
              }}
              labelStyle={{ color: chartAxis, marginBottom: 4 }}
              labelFormatter={(step) => (Number(step) === 4 ? 'Current' : 'Progress profile')}
              formatter={(value) => [`${Number(value)}%`, 'Completion']}
            />
            <Area
              type="monotone"
              dataKey="progress"
              name="Completion"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              activeDot={{ r: 5, fill: 'var(--primary)', stroke: 'var(--card)', strokeWidth: 2 }}
              isAnimationActive
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border/60 pt-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm font-semibold text-foreground">
            <span className="tabular-nums">{progress}%</span> Complete
          </span>
          <span className="text-xs tabular-nums text-muted-foreground">
            ({completedTasks}/{tasks.length} tasks)
          </span>
          {milestones.length > 0 && (
            <span className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
              <Flag aria-hidden="true" className="h-3 w-3" />
              {completedMilestones}/{milestones.length} milestones
            </span>
          )}
        </div>
        <Link
          to={`/goals/${goal.id}`}
          aria-label={`View ${goal.title}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-semibold text-lime-700 transition hover:text-lime-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 dark:text-lime-300 dark:hover:text-lime-200"
        >
          View goal
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-3 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        {nextTask ? (
          <>
            <ListChecks aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-cyan-700 dark:text-cyan-300" />
            <span className="truncate">Next: {nextTask.title}</span>
          </>
        ) : tasks.length > 0 ? (
          <>
            <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-lime-700 dark:text-lime-300" />
            <span>All tasks complete. Keep the momentum going.</span>
          </>
        ) : (
          <>
            <CircleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
            <span>No tasks yet. Add one to make progress measurable.</span>
          </>
        )}
      </div>
    </Card>
  );
}

export function Dashboard() {
  const { goals, loading: goalsLoading, error: goalsError, refetch } = useGoals();
  const { streak, loading: streakLoading } = useStreak();
  const { theme } = useThemeStore();

  const activeGoals = goals.filter((goal) => goal.status === 'active');
  const allTasks = goals.flatMap((goal) => goal.tasks ?? []);
  const completedTasks = allTasks.filter((task) => task.status === 'done').length;
  const overallProgress = calculateGoalProgress(allTasks);

  const upcomingDeadlines = goals
    .filter((goal) => goal.target_date && goal.status === 'active')
    .map((goal) => ({
      ...goal,
      daysUntil: differenceInCalendarDays(parseISO(goal.target_date!), new Date()),
    }))
    .filter((goal) => goal.daysUntil >= 0 && goal.daysUntil <= 14)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  const chartGrid = theme === 'dark' ? 'rgba(148, 163, 184, 0.13)' : 'rgba(100, 116, 139, 0.17)';
  const chartAxis = theme === 'dark' ? '#94a3b8' : '#64748b';
  const tooltipSurface = theme === 'dark' ? '#101821' : '#ffffff';
  const tooltipText = theme === 'dark' ? '#e2e8f0' : '#1e293b';

  if (goalsLoading || streakLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28 bg-muted/70" />
          <Skeleton className="h-9 w-56 bg-muted/70" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-[148px] rounded-2xl bg-muted/60" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {[1, 2].map((item) => (
            <Skeleton key={item} className="h-[340px] rounded-2xl bg-muted/60" />
          ))}
        </div>
      </div>
    );
  }

  if (goalsError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Card role="alert" className="rounded-2xl border border-rose-500/20 bg-card/80 p-6">
          <div className="flex items-start gap-3">
            <CircleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
            <div>
              <h1 className="font-semibold text-foreground">We couldn’t load your goals</h1>
              <p className="mt-1 text-sm text-muted-foreground">{goalsError}</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Try again
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const soonestDeadline = upcomingDeadlines[0];
  const dueTone: MetricTone = soonestDeadline && soonestDeadline.daysUntil <= 3 ? 'rose' : 'violet';

  return (
    <div className="relative isolate min-h-full overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-48 -z-10 h-[30rem] w-[30rem] rounded-full bg-cyan-500/[0.035] blur-[120px] dark:bg-cyan-400/[0.055]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 top-[28rem] -z-10 h-[28rem] w-[28rem] rounded-full bg-lime-500/[0.025] blur-[120px] dark:bg-lime-400/[0.04]"
      />

      <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-px w-5 bg-lime-500 dark:bg-lime-300" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Workspace / Overview
              </p>
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-[2rem]">
              Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              A clear view of your goals, focus, and momentum.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-500/60 dark:bg-lime-300/50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-600 dark:bg-lime-300" />
            </span>
            Your progress, in focus
          </div>
        </header>

        <section aria-label="Goal metrics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
          <MetricCard
            label="Active goals"
            value={activeGoals.length}
            detail={activeGoals.length === 1 ? 'One goal in motion' : `${activeGoals.length} goals in motion`}
            icon={Target}
            tone="cyan"
          />
          <MetricCard
            label="Overall progress"
            value={overallProgress}
            unit="%"
            detail={`${completedTasks}/${allTasks.length} tasks complete`}
            icon={Activity}
            tone="lime"
            progress={overallProgress}
          />
          <MetricCard
            label="Current streak"
            value={streak}
            unit="days"
            detail={streak > 0 ? 'Momentum is building' : 'Start a fresh streak today'}
            icon={Flame}
            tone="orange"
          />
          <MetricCard
            label="Due soon"
            value={upcomingDeadlines.length}
            detail={
              soonestDeadline
                ? soonestDeadline.daysUntil === 0
                  ? 'Your next deadline is today'
                  : `Next deadline in ${soonestDeadline.daysUntil} days`
                : 'No deadlines in the next 14 days'
            }
            icon={CalendarClock}
            tone={dueTone}
          />
        </section>

        {upcomingDeadlines.length > 0 && (
          <section aria-labelledby="deadlines-heading">
            <Card className="relative rounded-2xl border border-border/70 bg-card/75 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/75">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Keep an eye on
                  </p>
                  <h2 id="deadlines-heading" className="text-base font-semibold tracking-tight text-foreground">
                    Upcoming deadlines
                  </h2>
                </div>
                <span className="text-xs tabular-nums text-muted-foreground">Next 14 days</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {upcomingDeadlines.slice(0, 3).map((goal) => {
                  const urgent = goal.daysUntil <= 3;
                  return (
                    <Link
                      key={goal.id}
                      to={`/goals/${goal.id}`}
                      className="group flex min-w-0 items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/45 px-3.5 py-3 transition hover:border-primary/20 hover:bg-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{goal.title}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarDays aria-hidden="true" className="h-3.5 w-3.5" />
                          {formatRelativeDate(goal.target_date!)}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold tabular-nums ${
                        urgent
                          ? 'border-rose-500/20 bg-rose-500/[0.08] text-rose-700 dark:text-rose-300'
                          : 'border-cyan-500/20 bg-cyan-500/[0.08] text-cyan-800 dark:text-cyan-300'
                      }`}>
                        {goal.daysUntil === 0 ? 'Today' : goal.daysUntil === 1 ? '1 day' : `${goal.daysUntil} days`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </section>
        )}

        <section aria-labelledby="goals-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Signal / Progress
              </p>
              <h2 id="goals-heading" className="text-lg font-semibold tracking-tight text-foreground">
                Goal progress
              </h2>
            </div>
            {activeGoals.length > 0 && (
              <Link
                to="/goals"
                className="inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-muted-foreground transition hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                All goals
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {activeGoals.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {activeGoals.slice(0, 4).map((goal) => (
                <GoalProgressCard
                  key={goal.id}
                  goal={goal}
                  chartGrid={chartGrid}
                  chartAxis={chartAxis}
                  tooltipSurface={tooltipSurface}
                  tooltipText={tooltipText}
                />
              ))}
            </div>
          ) : (
            <Card className="relative overflow-hidden rounded-2xl border border-dashed border-border bg-card/55 px-6 py-12 text-center before:absolute before:inset-x-12 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/10 before:to-transparent">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-lime-500/20 bg-lime-500/[0.08] text-lime-700 dark:text-lime-300">
                <Target aria-hidden="true" className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">No active goals yet</h3>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-muted-foreground">
                Give your next big idea a first step. Your progress will show up here.
              </p>
              <Link
                to="/goals"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Explore goals
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}
