import {
  Activity,
  CheckSquare,
  ClipboardCheck,
  Flag,
  LayoutDashboard,
  LogOut,
  Target,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '../stores/authStore';

const navigation = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Goals', url: '/goals', icon: Target },
  { title: 'Milestones', url: '/milestones', icon: Flag },
  { title: 'Tasks', url: '/tasks', icon: CheckSquare },
  { title: 'Check-In', url: '/checkin', icon: ClipboardCheck },
];

export function AppSidebar() {
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/auth/login');
    } catch (err) {
      console.error('Failed to sign out', err);
    }
  };

  return (
    <Sidebar className="border-r border-sidebar-border/70 bg-sidebar/95 shadow-[12px_0_40px_rgba(0,0,0,0.08)] backdrop-blur-xl">
      <SidebarHeader className="border-b border-sidebar-border/70 bg-sidebar px-5 py-5">
        <Link
          to="/dashboard"
          aria-label="Goal Tracker dashboard"
          className="group flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-lime-500/20 bg-lime-500/[0.09] text-lime-700 transition group-hover:border-lime-500/40 dark:text-lime-300">
            <Target aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-[-0.03em] text-sidebar-foreground">
              Goal Tracker
            </span>
            <span className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Personal workspace
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="bg-sidebar px-3 py-5 text-sidebar-foreground">
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/80">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navigation.map(({ title, url, icon: Icon }) => {
                const isActive =
                  pathname === url || (url === '/goals' && pathname.startsWith('/goals/'));

                return (
                  <SidebarMenuItem key={url}>
                    <SidebarMenuButton
                      render={<Link to={url} />}
                      isActive={isActive}
                      tooltip={title}
                      className="relative h-10 rounded-xl px-3 text-sidebar-foreground/70 transition-all duration-200 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-lime-500/[0.09] data-[active=true]:font-semibold data-[active=true]:text-lime-800 data-[active=true]:shadow-[inset_0_0_0_1px_rgba(132,204,22,0.14)] before:absolute before:bottom-2 before:left-0 before:top-2 before:w-0.5 before:rounded-full before:bg-lime-600 before:opacity-0 before:transition-opacity data-[active=true]:before:opacity-100 dark:data-[active=true]:text-lime-200 dark:before:bg-lime-300"
                    >
                      <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                      <span>{title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mx-3 mt-6 border-t border-sidebar-border/60 pt-5">
          <div className="flex items-center gap-2 px-1 text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground/70">
            <Activity aria-hidden="true" className="h-3 w-3" />
            Make steady progress
          </div>
        </div>
      </SidebarContent>

      <SidebarFooter className="gap-3 border-t border-sidebar-border/70 bg-sidebar p-3">
        <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-sidebar-border/70 bg-background/45 px-3 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted text-xs font-semibold uppercase text-muted-foreground">
            {user?.email?.[0] ?? '?'}
          </span>
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              LOGGED IN AS
            </p>
            <p className="mt-1 truncate text-xs font-medium text-sidebar-foreground" title={user?.email ?? undefined}>
              {user?.email ?? 'Active session'}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSignOut}
          className="h-9 w-full justify-start rounded-xl border-sidebar-border/70 bg-transparent px-3 text-xs font-medium text-muted-foreground transition hover:border-rose-500/25 hover:bg-rose-500/[0.06] hover:text-rose-700 dark:hover:text-rose-300"
        >
          <LogOut aria-hidden="true" className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
