import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@/components/ui/sidebar"
import { LayoutDashboard, Target, Flag, CheckSquare, LogOut, ClipboardCheck } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { useAuthStore } from "../stores/authStore"
import { Button } from "@/components/ui/button"

export function AppSidebar() {
    const { user, signOut } = useAuthStore();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        try {
            await signOut();
            navigate("/auth/login");
        } catch (err) {
            console.error("Failed to sign out", err);
        }
    };

    return (
        <Sidebar className="border-r border-sidebar-border">
            <SidebarHeader className="p-4 font-bold text-foreground border-b border-sidebar-border bg-sidebar flex items-center justify-between">
                <span className="text-primary">Goal Tracker</span>
            </SidebarHeader>

            <SidebarContent className="bg-sidebar text-sidebar-foreground">
                <SidebarGroup>
                    <SidebarGroupLabel className="text-muted-foreground">Application</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton render={<Link to="/dashboard" />}>
                                    <LayoutDashboard className="text-muted-foreground group-hover:text-foreground" />
                                    <span>Dashboard</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton render={<Link to="/goals" />}>
                                    <Target className="text-muted-foreground group-hover:text-foreground" />
                                    <span>Goals</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton render={<Link to="/milestones" />}>
                                    <Flag className="text-muted-foreground group-hover:text-foreground" />
                                    <span>Milestones</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton render={<Link to="/tasks" />}>
                                    <CheckSquare className="text-muted-foreground group-hover:text-foreground" />
                                    <span>Tasks</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton render={<Link to="/checkin" />}>
                                    <ClipboardCheck className="text-muted-foreground group-hover:text-foreground" />
                                    <span>Check-In</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="p-4 bg-sidebar border-t border-sidebar-border flex flex-col gap-3">
                {user && (
                    <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Logged in as:</span>
                        <span className="text-xs text-foreground truncate font-semibold" title={user.email}>{user.email}</span>
                    </div>
                )}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-sidebar-accent border-sidebar-border"
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                </Button>
            </SidebarFooter>
        </Sidebar>
    )
}
