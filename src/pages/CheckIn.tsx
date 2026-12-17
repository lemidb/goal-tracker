import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { CheckCircleIcon, ClockIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { useGoals } from '../hooks/useGoals';
import { useTasks } from '../hooks/useTasks';
import { useCheckIns } from '../hooks/useCheckIns';
import { type CheckInFormData } from '../schemas/checkin.schema';

const moodEmojis = ['😫', '😕', '😐', '🙂', '😄'];
const moodLabels = ['Struggling', 'Unsure', 'Neutral', 'Good', 'Excellent'];
const confidenceEmojis = ['😰', '😬', '🤔', '😌', '💪'];
const confidenceLabels = ['Very Low', 'Low', 'Moderate', 'High', 'Very High'];

export function CheckIn() {
  const { goals, loading: goalsLoading } = useGoals();
  const { checkIns, submitCheckIn, loading: checkInsLoading } = useCheckIns();
  const [selectedGoalId, setSelectedGoalId] = useState<string>('');
  const [moodRating, setMoodRating] = useState<number>(3);
  const [confidenceRating, setConfidenceRating] = useState<number>(3);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  const { tasks, loading: tasksLoading } = useTasks(selectedGoalId || '');

  const activeGoals = goals.filter((g) => g.status === 'active');
  const today = new Date().toISOString().split('T')[0];

  const { register, handleSubmit, reset } = useForm<{ note: string }>({
    defaultValues: { note: '' },
  });

  useEffect(() => {
    if (activeGoals.length > 0 && !selectedGoalId) {
      setSelectedGoalId(activeGoals[0].id);
    }
  }, [activeGoals.length]);

  const onSubmit = async (data: { note: string }) => {
    if (!selectedGoalId) return;

    try {
      setSubmitting(true);
      const payload: CheckInFormData = {
        goal_id: selectedGoalId,
        date: today,
        note: data.note || undefined,
        mood_rating: moodRating,
        confidence_rating: confidenceRating,
        completed_task_ids: Array.from(selectedTasks),
      };

      await submitCheckIn(payload);
      reset();
      setMoodRating(3);
      setConfidenceRating(3);
      setSelectedTasks(new Set());
    } catch (err) {
      // Error already toasted by hook
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTask = (taskId: string) => {
    setSelectedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  if (goalsLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Skeleton className="h-9 w-48 rounded-xl bg-muted/60" />
        <Skeleton className="h-32 rounded-2xl bg-muted/60" />
      </div>
    );
  }

  if (activeGoals.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Card className="relative space-y-3 rounded-2xl border border-dashed border-border bg-card/70 p-8 text-center before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent">
          <CheckCircleIcon className="w-12 h-12 text-muted-foreground/40 mx-auto" />
          <h2 className="text-lg font-semibold">No Active Goals</h2>
          <p className="text-sm text-muted-foreground">
            Create an active goal first to start tracking your daily progress.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative isolate min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-lime-500/[0.035] blur-[120px] dark:bg-lime-400/[0.05]" />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
        {/* Left Column - Check-In Form */}
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Workspace / Reflection</p>
              <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-[2rem]">Daily Check-In</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                <CalendarIcon className="w-4 h-4" />
                {new Date(today).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Goal Picker */}
            <Card className="relative rounded-2xl border border-border/70 bg-card/80 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/85 sm:p-6">
              <p id="goal-picker-label" className="mb-3 text-sm font-semibold">Select Goal</p>
              <div role="group" aria-labelledby="goal-picker-label" className="flex flex-wrap gap-2">
                {activeGoals.map((goal) => (
                  <button
                    key={goal.id}
                    type="button"
                    aria-pressed={selectedGoalId === goal.id}
                    onClick={() => setSelectedGoalId(goal.id)}
                    className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                      selectedGoalId === goal.id
                        ? 'bg-primary text-primary-foreground border-primary shadow-[0_4px_14px_rgba(132,204,22,0.16)]'
                        : 'bg-background/60 text-foreground border-border/70 hover:border-primary/40 hover:bg-accent'
                    }`}
                  >
                    {goal.title}
                  </button>
                ))}
              </div>
            </Card>

            {/* Mood & Confidence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mood */}
              <Card className="relative rounded-2xl border border-border/70 bg-card/80 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/85 sm:p-6">
                <p id="mood-label" className="mb-1 text-sm font-semibold">How are you feeling?</p>
                <p className="text-xs text-muted-foreground mb-3">{moodLabels[moodRating - 1]}</p>
                <div role="group" aria-labelledby="mood-label" className="flex justify-between gap-2">
                  {moodEmojis.map((emoji, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={moodLabels[idx]}
                      aria-pressed={moodRating === idx + 1}
                      onClick={() => setMoodRating(idx + 1)}
                      className={`text-4xl transition-all hover:scale-110 ${
                        moodRating === idx + 1 ? 'scale-125 drop-shadow-lg' : 'opacity-30 grayscale'
                      }`}
                      title={moodLabels[idx]}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </Card>

              {/* Confidence */}
              <Card className="relative rounded-2xl border border-border/70 bg-card/80 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/85 sm:p-6">
                <p id="confidence-label" className="mb-1 text-sm font-semibold">How confident are you?</p>
                <p className="text-xs text-muted-foreground mb-3">{confidenceLabels[confidenceRating - 1]}</p>
                <div role="group" aria-labelledby="confidence-label" className="flex justify-between gap-2">
                  {confidenceEmojis.map((emoji, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={confidenceLabels[idx]}
                      aria-pressed={confidenceRating === idx + 1}
                      onClick={() => setConfidenceRating(idx + 1)}
                      className={`text-4xl transition-all hover:scale-110 ${
                        confidenceRating === idx + 1 ? 'scale-125 drop-shadow-lg' : 'opacity-30 grayscale'
                      }`}
                      title={confidenceLabels[idx]}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </Card>
            </div>

            {/* Tasks */}
            {selectedGoalId && (
              <Card className="relative rounded-2xl border border-border/70 bg-card/80 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/85 sm:p-6">
                <div role="group" aria-label="Tasks completed today">
                <p className="mb-3 flex items-center justify-between text-sm font-semibold">
                  <span>Tasks completed today</span>
                  {selectedTasks.size > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {selectedTasks.size} selected
                    </Badge>
                  )}
                </p>
                {tasksLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map((n) => (
                      <Skeleton key={n} className="h-10 bg-muted" />
                    ))}
                  </div>
                ) : tasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-3">No tasks for this goal yet</p>
                ) : (
                  <div className="space-y-1.5">
                    {tasks
                      .filter((t) => t.status !== 'done')
                      .map((task) => (
                        <label
                          key={task.id}
                          className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors border ${
                            selectedTasks.has(task.id)
                              ? 'bg-lime-500/[0.08] border-lime-600/30 dark:bg-lime-300/[0.08] dark:border-lime-300/25'
                              : 'bg-background/50 border-border/70 hover:bg-accent'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedTasks.has(task.id)}
                            onChange={() => toggleTask(task.id)}
                            className="h-5 w-5 rounded accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          />
                          <span className="text-sm flex-1">{task.title}</span>
                        </label>
                      ))}
                  </div>
                )}
                </div>
              </Card>
            )}

            {/* Note */}
            <Card className="relative rounded-2xl border border-border/70 bg-card/80 p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/85 sm:p-6">
              <label htmlFor="checkin-note" className="mb-3 block text-sm font-semibold">Note (optional)</label>
              <Textarea
                {...register('note')}
                id="checkin-note"
                placeholder="What did you accomplish? Any blockers or insights?"
                className="min-h-[100px] resize-none"
              />
            </Card>

            <Button
              type="submit"
              disabled={submitting || !selectedGoalId}
              className="h-12 w-full text-base font-semibold shadow-sm transition hover:-translate-y-0.5"
            >
              {submitting ? 'Saving...' : '✓ Save Check-In'}
            </Button>
          </form>
        </div>

        {/* Right Column - Recent Check-Ins */}
        <div className="space-y-4 xl:sticky xl:top-20">
          <div className="flex items-center gap-2">
            <ClockIcon className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Recent Check-Ins</h2>
          </div>

          {checkInsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-32 bg-muted rounded-lg" />
              ))}
            </div>
          ) : checkIns.length === 0 ? (
            <Card className="relative rounded-2xl border border-dashed border-border bg-card/70 p-6 text-center before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent">
              <CheckCircleIcon className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No check-ins yet. Complete your first one!
              </p>
            </Card>
          ) : (
            <div className="space-y-3 max-h-[calc(100vh-12rem)] overflow-y-auto pr-1">
              {checkIns.slice(0, 20).map((checkIn) => {
                const goal = goals.find((g) => g.id === checkIn.goal_id);
                const checkInDate = new Date(checkIn.date);
                const isToday = checkIn.date === today;

                return (
                  <Card key={checkIn.id} className={`relative rounded-2xl border border-border/70 bg-card/80 p-4 shadow-sm before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/85 ${isToday ? 'ring-1 ring-primary/60' : ''}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">
                            {checkInDate.toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                          {isToday && (
                            <Badge variant="secondary" className="text-xs px-1.5 py-0">
                              Today
                            </Badge>
                          )}
                        </div>
                        {goal && (
                          <p className="text-xs text-muted-foreground truncate">
                            {goal.title}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-2xl flex-shrink-0 ml-2">
                        <span title={moodLabels[checkIn.mood_rating - 1]}>
                          {moodEmojis[checkIn.mood_rating - 1]}
                        </span>
                        <span title={confidenceLabels[checkIn.confidence_rating - 1]}>
                          {confidenceEmojis[checkIn.confidence_rating - 1]}
                        </span>
                      </div>
                      </div>
                    {checkIn.note && (
                      <>
                        <Separator className="my-2" />
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {checkIn.note}
                        </p>
                      </>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
        </div>
    </div>
  );
}
