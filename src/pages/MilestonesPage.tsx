import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import type { Milestone } from '../types/domain';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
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
  done: 'bg-green-500/10 text-green-500 border-green-500/20',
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

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Milestones</h1>
            <p className="text-muted-foreground mt-1">All milestones across your goals</p>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-1.5"
          >
            <PlusIcon className="w-5 h-5" />
            Add Milestone
          </Button>
        </div>

        {/* Filter */}
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground focus:outline-none w-[160px]"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
              <span className="flex items-center text-sm text-muted-foreground">
                {filtered.length} milestone{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-16 bg-muted rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border rounded-lg">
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
                className="bg-card border-border hover:border-muted-foreground/30 transition-all group"
              >
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center gap-3 flex-wrap">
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
                          className="text-xs text-blue-500 hover:text-blue-400 hover:underline"
                        >
                          {milestone.goal.title}
                        </Link>
                      )}
                      {/* Action buttons (only visible on hover) */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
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
