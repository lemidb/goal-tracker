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
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48 bg-muted" />
        <Skeleton className="h-32 bg-muted rounded-lg" />
      </div>
    );
  }

  if (activeGoals.length === 0) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <Card className="p-8 text-center space-y-3">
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
    <div className="p-6 max-w-5xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Check-In Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Daily Check-In</h1>
              <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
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
            <Card className="p-5">
              <label className="text-sm font-semibold mb-3 block">Select Goal</label>
              <div className="flex flex-wrap gap-2">
                {activeGoals.map((goal) => (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setSelectedGoalId(goal.id)}
                    className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                      selectedGoalId === goal.id
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-card text-foreground border-border hover:border-blue-400 hover:bg-accent'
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
              <Card className="p-5">
                <label className="text-sm font-semibold mb-1 block">How are you feeling?</label>
                <p className="text-xs text-muted-foreground mb-3">{moodLabels[moodRating - 1]}</p>
                <div className="flex justify-between gap-2">
                  {moodEmojis.map((emoji, idx) => (
                    <button
                      key={idx}
                      type="button"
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
              <Card className="p-5">
                <label className="text-sm font-semibold mb-1 block">How confident are you?</label>
                <p className="text-xs text-muted-foreground mb-3">{confidenceLabels[confidenceRating - 1]}</p>
                <div className="flex justify-between gap-2">
                  {confidenceEmojis.map((emoji, idx) => (
                    <button
                      key={idx}
                      type="button"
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
              <Card className="p-5">
                <label className="text-sm font-semibold mb-3 block flex items-center justify-between">
                  <span>Tasks completed today</span>
                  {selectedTasks.size > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {selectedTasks.size} selected
                    </Badge>
                  )}
                </label>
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
                              ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
                              : 'bg-card border-border hover:bg-accent'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedTasks.has(task.id)}
                            onChange={() => toggleTask(task.id)}
                            className="w-5 h-5 rounded"
                          />
                          <span className="text-sm flex-1">{task.title}</span>
                        </label>
                      ))}
                  </div>
                )}
              </Card>
            )}

            {/* Note */}
            <Card className="p-5">
              <label className="text-sm font-semibold mb-3 block">Note (optional)</label>
              <Textarea
                {...register('note')}
                placeholder="What did you accomplish? Any blockers or insights?"
                className="min-h-[100px] resize-none"
              />
            </Card>

            <Button
              type="submit"
              disabled={submitting || !selectedGoalId}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 text-base font-medium"
            >
              {submitting ? 'Saving...' : '✓ Save Check-In'}
            </Button>
          </form>
        </div>

        {/* Right Column - Recent Check-Ins */}
        <div className="space-y-4">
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
            <Card className="p-6 text-center">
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
                  <Card key={checkIn.id} className={`p-4 ${isToday ? 'ring-2 ring-blue-500' : ''}`}>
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
  );
}
