import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import type { Milestone } from '../types/domain';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FlagIcon, PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { formatRelativeDate } from '../lib/utils';
import { MilestoneForm } from '../components/milestones/MilestoneForm';
import { useGoals } from '../hooks/useGoals';
import { createMilestone, updateMilestone, deleteMilestone } from '../lib/api/milestones';
import type { MilestoneFormData } from '../schemas/milestone.schema';

type MilestoneWithGoal = Milestone & { goal?: { id: string; title: string } };

const statusConfig = {
  pending: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
  in_progress: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  done: 'bg-lime-500/10 text-lime-700 border-lime-500/20 dark:text-lime-300',
} as const;

const statusLabel = {
  pending: 'Pending',
  in_progress: 'In Progress',
  done: 'Done',
} as const;

export function MilestonesPage() {
  const [milestones, setMilestones] = useState<MilestoneWithGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const { goals } = useGoals();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<MilestoneWithGoal | null>(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const { data, error: err } = await supabase
        .from('milestones')
        .select('*, goal:goals(id, title)')
        .order('created_at', { ascending: false });
      if (err) throw new Error(err.message);
      setMilestones((data ?? []) as MilestoneWithGoal[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load milestones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleAddMilestone = async (formData: MilestoneFormData, goalId?: string) => {
    if (!goalId) {
      toast.error('A milestone must be associated with a goal.');
      return;
    }
    try {
      await createMilestone(goalId, formData);
      setShowAddForm(false);
      await fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create milestone');
    }
  };

  const handleEditMilestoneSubmit = async (formData: MilestoneFormData, goalId?: string) => {
    if (!editingMilestone) return;
    try {
      await updateMilestone(editingMilestone.id, formData);
      if (goalId && goalId !== editingMilestone.goal_id) {
        // Also update goal_id if changed
        const { error: patchError } = await supabase
          .from('milestones')
          .update({ goal_id: goalId })
          .eq('id', editingMilestone.id);
        if (patchError) throw new Error(patchError.message);
      }
      setEditingMilestone(null);
      await fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update milestone');
    }
  };

  const handleDeleteMilestone = async (id: string) => {
    toast('Delete this milestone?', {
      description: 'This will also unattach tasks from it.',
      action: {
        label: 'Delete',
        onClick: async () => {
          try {
            await deleteMilestone(id);
            await fetchAll();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to delete milestone');
          }
        },
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  const filtered = filterStatus === 'all'
    ? milestones
    : milestones.filter((m) => m.status === filterStatus);
  const completedCount = milestones.filter((milestone) => milestone.status === 'done').length;
  const inProgressCount = milestones.filter((milestone) => milestone.status === 'in_progress').length;

  return (
    <div className="relative isolate min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-lime-500/[0.035] blur-[120px] dark:bg-lime-400/[0.05]" />
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Workspace / Checkpoints</p>
            <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-[2rem]">Milestones</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Break larger goals into meaningful checkpoints.</p>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            className="flex min-h-10 items-center gap-2 font-semibold shadow-sm transition hover:-translate-y-0.5"
          >
            <PlusIcon className="w-5 h-5" />
            Add Milestone
          </Button>
        </div>

        {/* Filter */}
        <Card className="relative rounded-2xl border border-border/70 bg-card/80 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/80">
          <CardContent className="pt-5 sm:pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger aria-label="Filter by status" className="sm:w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
              <span className="flex min-h-10 items-center text-sm tabular-nums text-muted-foreground">
                Showing {filtered.length} of {milestones.length} milestones
              </span>
            </div>
          </CardContent>
        </Card>

        <section aria-label="Milestone summary" className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total', value: milestones.length, tone: 'text-foreground' },
            { label: 'In progress', value: inProgressCount, tone: 'text-amber-600 dark:text-amber-300' },
            { label: 'Completed', value: completedCount, tone: 'text-lime-700 dark:text-lime-300' },
          ].map((metric) => (
            <Card key={metric.label} className="relative rounded-2xl border border-border/70 bg-card/75 p-4 shadow-sm before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/75 sm:p-5">
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                <span className={metric.tone}>{metric.value}</span>
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{metric.label}</p>
            </Card>
          ))}
        </section>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-20 rounded-2xl bg-muted/60" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 py-20 text-center">
            <FlagIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-lg font-medium">No milestones found</p>
            <p className="text-muted-foreground/60 text-sm mt-1">
              Create goals and add milestones to them to see them here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((milestone) => (
              <Card
                key={milestone.id}
                className="group relative rounded-2xl border border-border/70 bg-card/80 shadow-[0_8px_28px_rgba(15,23,42,0.04)] transition-all before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent hover:border-primary/25 hover:shadow-lg dark:bg-[#111a24]/85"
              >
                <CardHeader className="py-3 px-4">
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <FlagIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <CardTitle className="text-base font-semibold flex-1">
                      {milestone.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant="outline"
                        className={`text-xs py-0 h-5 ${statusConfig[milestone.status]}`}
                      >
                        {statusLabel[milestone.status]}
                      </Badge>
                      {milestone.target_date && (
                        <Badge
                          variant="outline"
                          className="text-xs py-0 h-5 border-border text-muted-foreground"
                        >
                          {formatRelativeDate(milestone.target_date)}
                        </Badge>
                      )}
                      {milestone.goal && (
                        <Link
                          to={`/goals/${milestone.goal.id}`}
                          className="rounded text-xs font-medium text-lime-700 hover:text-lime-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-lime-300 dark:hover:text-lime-200"
                        >
                          {milestone.goal.title}
                        </Link>
                      )}
                      {/* Action buttons (only visible on hover) */}
                      <div className="ml-0 flex items-center gap-0.5 opacity-100 transition-opacity sm:ml-2 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-accent"
                          onClick={() => setEditingMilestone(milestone)}
                          aria-label="Edit milestone"
                        >
                          <PencilIcon className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
                          onClick={() => handleDeleteMilestone(milestone.id)}
                          aria-label="Delete milestone"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>

      {goals && (
        <>
          <MilestoneForm
            open={showAddForm}
            onOpenChange={setShowAddForm}
            onSubmit={handleAddMilestone}
            title="New Milestone"
            goals={goals}
          />

          {editingMilestone && (
            <MilestoneForm
              open={!!editingMilestone}
              onOpenChange={(open) => !open && setEditingMilestone(null)}
              onSubmit={handleEditMilestoneSubmit}
              title="Edit Milestone"
              goals={goals}
              defaultValues={{
                title: editingMilestone.title,
                status: editingMilestone.status,
                target_date: editingMilestone.target_date,
                goal_id: editingMilestone.goal_id,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
