import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useGoals } from "../hooks/useGoals";
import { getCategories, createCategory, deleteCategory } from "../lib/api/categories";
import type { Category, Goal } from "../types/domain";
import type { GoalFormData } from "../schemas/goal.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusIcon, TagIcon, TrashIcon, PencilIcon } from "@heroicons/react/24/outline";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { goalSchema } from "../schemas/goal.schema";
import { formatRelativeDate, calculateGoalProgress } from "../lib/utils";

export function Goals() {
  const { goals, loading, error, addGoal, editGoal, removeGoal } = useGoals();
  const [categories, setCategories] = useState<Category[]>([]);
  const [showGoalDialog, setShowGoalDialog] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("#84cc16");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<GoalFormData>({
    resolver: zodResolver(goalSchema),
    defaultValues: editingGoal || { title: "", description: "", priority: "medium", status: "active" },
  });

  const loadCategories = async () => {
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  useEffect(() => { loadCategories(); }, []);

  useEffect(() => {
    if (editingGoal) {
      reset(editingGoal);
    } else {
      reset({ title: "", description: "", priority: "medium", status: "active" });
    }
  }, [editingGoal, reset]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await createCategory({ name: newCatName, color: newCatColor });
      setNewCatName("");
      setNewCatColor("#84cc16");
      loadCategories();
      setShowCategoryDialog(false);
    } catch (err) { toast.error("Error creating category"); }
  };

  const onSubmit = async (data: GoalFormData) => {
    try {
      if (editingGoal) {
        await editGoal(editingGoal.id, data);
      } else {
        await addGoal(data);
      }
      setShowGoalDialog(false);
      setEditingGoal(null);
      reset();
    } catch (err) { toast.error("Failed to save goal"); }
  };

  const handleDeleteClick = async (id: string) => {
    toast('Delete this goal?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          try { await removeGoal(id); } catch (err) { toast.error("Failed to delete goal"); }
        },
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  const filteredGoals = goals.filter((goal) => {
    const matchesStatus = filterStatus === "all" || goal.status === filterStatus;
    const matchesPriority = filterPriority === "all" || goal.priority === filterPriority;
    const matchesCategory = filterCategory === "all" || goal.category_id === filterCategory;
    const matchesSearch = goal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (goal.description && goal.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
  });

  const priorityColors: Record<string, string> = {
    low: "bg-slate-500/10 text-slate-500 border-slate-500/20",
    medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    high: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  const statusColors: Record<string, string> = {
    active: "bg-green-500/10 text-green-500 border-green-500/20",
    paused: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    completed: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20 dark:text-cyan-300",
    abandoned: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  return (
    <div className="relative isolate min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-lime-500/[0.035] blur-[120px] dark:bg-lime-400/[0.05]" />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Workspace / Intentions</p>
            <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-[2rem]">Goals</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Turn what matters into progress you can see.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
              <DialogTrigger>
                <span className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted hover:text-foreground cursor-pointer">
                  <TagIcon className="w-4 h-4 mr-2" />Categories
                </span>
              </DialogTrigger>
              <DialogContent className="bg-background border-border text-foreground shadow-2xl">
                <DialogHeader>
                  <DialogTitle>Manage Categories</DialogTitle>
                  <DialogDescription>Create and organize your goal categories</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
                  <div>
                    <Input type="text" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="Category name" />
                  </div>
                  <div className="flex gap-2">
                    <input type="color" value={newCatColor} onChange={(e) => setNewCatColor(e.target.value)} className="w-12 h-10 rounded cursor-pointer bg-transparent border-0" />
                    <Input type="text" value={newCatColor} onChange={(e) => setNewCatColor(e.target.value)} className="flex-1 uppercase" />
                  </div>
                  <Button type="submit" className="w-full font-medium">Add Category</Button>
                </form>
                <div className="flex flex-wrap gap-2 mt-4 max-h-[200px] overflow-y-auto">
                  {categories.map((cat) => (
                    <Badge key={cat.id} variant="outline" className="px-3 py-1 flex items-center">
                      <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: cat.color }} />
                      {cat.name}
                      <button type="button" onClick={() => deleteCategory(cat.id).then(loadCategories)} className="ml-2 text-muted-foreground hover:text-red-400 font-bold transition-colors">x</button>
                    </Badge>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showGoalDialog} onOpenChange={(open) => { setShowGoalDialog(open); if (!open) { setEditingGoal(null); reset(); } }}>
              <DialogTrigger>
                <span className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:opacity-90 cursor-pointer">
                  <PlusIcon className="w-4 h-4 mr-2" />New Goal
                </span>
              </DialogTrigger>
              <DialogContent className="bg-background border-border text-foreground shadow-2xl">
                <DialogHeader>
                  <DialogTitle>{editingGoal ? "Edit Goal" : "Create New Goal"}</DialogTitle>
                  <DialogDescription>Set your objective and track progress</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
                  <div>
                    <Input {...register("title")} placeholder="Goal title" />
                    {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
                  </div>
                  <div>
                    <Textarea {...register("description")} placeholder="Description" rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Controller
                        control={control}
                        name="category_id"
                        render={({ field }) => (
                          <Select
                            value={field.value ?? 'none'}
                            onValueChange={(value) => field.onChange(value === 'none' ? null : value)}
                          >
                            <SelectTrigger aria-label="Category">
                              <SelectValue placeholder="No Category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No Category</SelectItem>
                              {categories.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div>
                      <Input {...register("target_date")} type="date" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Controller
                        control={control}
                        name="priority"
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger aria-label="Priority">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div>
                      <Controller
                        control={control}
                        name="status"
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger aria-label="Status">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="paused">Paused</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="abandoned">Abandoned</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full font-medium">Save Goal</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="relative rounded-2xl border border-border/70 bg-card/80 shadow-[0_8px_28px_rgba(15,23,42,0.05)] before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent dark:bg-[#111a24]/80">
          <CardContent className="pt-5 sm:pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Input type="text" placeholder="Search goals..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="h-10 w-full rounded-xl bg-background/70 sm:w-64" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger aria-label="Filter by status" className="sm:w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger aria-label="Filter by priority" className="sm:w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger aria-label="Filter by category" className="sm:w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>}

        {loading ? (
          <div className="text-center py-12 text-muted-foreground font-medium">Loading goals...</div>
        ) : filteredGoals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 py-20 text-center">
            <p className="text-muted-foreground text-lg font-medium">No goals found</p>
            <p className="text-muted-foreground/60 text-sm mt-1">Create your first goal to get started!</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredGoals.map((goal) => {
              const progress = calculateGoalProgress(goal.tasks);
              return (
                <Card key={goal.id} className="group relative flex flex-col justify-between rounded-2xl border border-border/70 bg-card/80 shadow-[0_8px_28px_rgba(15,23,42,0.05)] transition-all duration-200 before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-xl dark:bg-[#111a24]/85">
                  <div className="flex-1">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start gap-4">
                        <CardTitle className="text-lg font-semibold tracking-tight transition-colors group-hover:text-primary line-clamp-1 flex-1">
                          <Link to={`/goals/${goal.id}`} className="block w-full">{goal.title}</Link>
                        </CardTitle>
                        <div className="flex gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-accent text-muted-foreground hover:text-accent-foreground" onClick={(e) => { e.preventDefault(); 
setEditingGoal(goal); setShowGoalDialog(true); }}><PencilIcon className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-accent text-muted-foreground hover:text-red-400" onClick={(e) => { e.preventDefault(); handleDeleteClick(goal.id); 
}}><TrashIcon className="w-4 h-4" /></Button>
                        </div>
                      </div>
                      {goal.description && <CardDescription className="line-clamp-2 mt-2 leading-relaxed text-sm">{goal.description}</CardDescription>}
                    </CardHeader>
                  </div>
                  <CardContent className="space-y-4 pt-0">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="outline" className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wide ${priorityColors[goal.priority]}`}>{goal.priority}</Badge>
                      <Badge variant="outline" className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wide ${statusColors[goal.status]}`}>{goal.status}</Badge>
                      {goal.category && <Badge variant="outline" className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wide border-transparent" style={{ backgroundColor: 
`${goal.category.color}15`, color: goal.category.color }}>{goal.category.name}</Badge>}
                      {goal.target_date && <Badge variant="outline" className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wide bg-secondary text-muted-foreground 
border-transparent">{formatRelativeDate(goal.target_date)}</Badge>}
                    </div>
                    <div className="space-y-1.5 pt-2 border-t border-border">
                      <div className="flex justify-between text-xs text-muted-foreground font-semibold mb-1">
                        <span>Progress</span>
                        <span className="tabular-nums">{progress}%</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                        <div className="h-2 rounded-full bg-gradient-to-r from-lime-600 to-lime-400 transition-all duration-500 dark:from-lime-400 dark:to-emerald-300" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
