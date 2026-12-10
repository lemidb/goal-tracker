import { createBrowserRouter, Outlet, useLocation } from "react-router-dom";
import { Login } from "./pages/auth/Login";
import { Signup } from "./pages/auth/Signup";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Goals } from "./pages/Goals";
import { GoalDetail } from "./pages/GoalDetail";
import { MilestonesPage } from "./pages/MilestonesPage";
import { TasksPage } from "./pages/TasksPage";
import { CheckIn } from "./pages/CheckIn";
import { Dashboard } from "./pages/Dashboard";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "./components/ui/button";
import { useThemeStore } from "./stores/themeStore";
import { Moon, Sun } from "lucide-react";
import { Toaster } from "sonner";


function SidebarLayout() {
  const { theme, toggleTheme } = useThemeStore();
  const { pathname } = useLocation();
  const currentSection = pathname.startsWith('/goals')
    ? 'Goals'
    : pathname.startsWith('/milestones')
      ? 'Milestones'
      : pathname.startsWith('/tasks')
        ? 'Tasks'
        : pathname.startsWith('/checkin')
          ? 'Check-In'
          : pathname === '/'
            ? 'Goals'
            : 'Dashboard';

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex min-h-screen w-full flex-1 flex-col bg-background text-foreground">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border/70 bg-background/85 px-3 backdrop-blur-xl sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <SidebarTrigger className="h-9 w-9 rounded-xl border border-border/70 bg-card/60 text-muted-foreground transition hover:bg-accent hover:text-foreground" />
            <div className="hidden h-5 w-px bg-border sm:block" />
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.17em] text-muted-foreground">
              Workspace <span className="mx-1.5 text-border">/</span>
              <span className="text-foreground/80">{currentSection}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-border/70 bg-card/50 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.13em] text-muted-foreground sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-500 dark:bg-lime-300" />
              Stay focused
            </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-xl border border-border/70 bg-card/60 text-muted-foreground transition hover:bg-accent hover:text-foreground"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          </div>
        </header>
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
      <Toaster richColors closeButton position="bottom-right" />
    </SidebarProvider>
  );
}

export const router = createBrowserRouter([
  {
    path: "/auth/login",
    element: <Login />,
  },
  {
    path: "/auth/signup",
    element: <Signup />,
  },
  {
    element: (
      <ProtectedRoute>
        <SidebarLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/",
        element: <Goals />,
      },
      {
        path: "/dashboard",
        element: <Dashboard />,
      },
      {
        path: "/goals",
        element: <Goals />,
      },
      {
        path: "/goals/:id",
        element: <GoalDetail />,
      },
      {
        path: "/milestones",
        element: <MilestonesPage />,
      },
      {
        path: "/tasks",
        element: <TasksPage />,
      },
      {
        path: "/checkin",
        element: <CheckIn />,
      },
    ],
  },
]);
