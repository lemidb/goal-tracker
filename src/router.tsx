import { createBrowserRouter, Outlet } from "react-router-dom";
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
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex flex-1 flex-col w-full min-h-screen bg-background text-foreground">
        <div className="p-2 border-b border-border bg-card flex items-center justify-between">
          <SidebarTrigger />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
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
