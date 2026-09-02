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
import { PlusIcon, TagIcon, TrashIcon, PencilIcon } from "@heroicons/react/24/outline";
import { useForm } from "react-hook-form";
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
  const [newCatColor, setNewCatColor] = useState("#3b82f6");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<GoalFormData>({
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
      setNewCatColor("#3b82f6");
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
    low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    high: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  const statusColors: Record<string, string> = {
    active: "bg-green-500/10 text-green-500 border-green-500/20",
    paused: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    completed: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    abandoned: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground animate-fade-in">Goals</h1>
            <p className="text-muted-foreground mt-1">Track and manage your objectives</p>
          </div>
          <div className="flex gap-2">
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
                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium">Add Category</Button>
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
                <span className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 cursor-pointer">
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
                      <select onChange={(e) => setValue("category_id", e.target.value || null)} className="w-full h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground 
focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                        <option value="">No Category</option>
                        {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <Input {...register("target_date")} type="date" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <select onChange={(e) => setValue("priority", e.target.value as any)} className="w-full h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground 
focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                    <div>
                      <select onChange={(e) => setValue("status", e.target.value as any)} className="w-full h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground 
focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="completed">Completed</option>
                        <option value="abandoned">Abandoned</option>
                      </select>
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors">Save Goal</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-3">
              <Input type="text" placeholder="Search goals..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full md:w-64" />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground focus:outline-none 
w-[140px] transition-colors">
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
              <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground 
focus:outline-none w-[140px] transition-colors">
                <option value="all">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="h-10 px-3 py-2 bg-background border border-input rounded-md text-sm text-foreground 
focus:outline-none w-[160px] transition-colors">
                <option value="all">All Categories</option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
          </CardContent>
        </Card>

        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>}

        {loading ? (
          <div className="text-center py-12 text-muted-foreground font-medium">Loading goals...</div>
        ) : filteredGoals.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border rounded-lg">
            <p className="text-muted-foreground text-lg font-medium">No goals found</p>
            <p className="text-muted-foreground/60 text-sm mt-1">Create your first goal to get started!</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredGoals.map((goal) => {
              const progress = calculateGoalProgress(goal.tasks);
              return (
                <Card key={goal.id} className="bg-card border-border hover:border-muted-foreground/30 hover:shadow-2xl transition-all duration-300 group flex flex-col justify-between">
                  <div className="flex-1">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start gap-4">
                        <CardTitle className="text-lg font-bold tracking-tight group-hover:text-blue-400 transition-colors line-clamp-1 flex-1">
                          <Link to={`/goals/${goal.id}`} className="block w-full">{goal.title}</Link>
                        </CardTitle>
                        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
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
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-500 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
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
