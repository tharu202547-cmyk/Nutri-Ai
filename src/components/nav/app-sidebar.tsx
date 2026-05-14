"use client";

import {
  LayoutDashboard,
  Camera,
  Activity,
  History,
  Bot,
  Settings,
  Dumbbell,
  User,
  Zap,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Nutri-Scanner",
    url: "/scanner",
    icon: Camera,
  },
  {
    title: "Workouts",
    url: "/workouts",
    icon: Dumbbell,
  },
  {
    title: "AI Coach",
    url: "/coach",
    icon: Bot,
  },
  {
    title: "Progress",
    url: "/progress",
    icon: History,
  },
  {
    title: "Health Metrics",
    url: "/metrics",
    icon: Activity,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="flex items-center justify-between p-6">
        <div className="flex items-center gap-3 font-headline font-black text-2xl group-data-[collapsible=icon]:justify-center">
          <div className="bg-gradient-to-br from-primary to-accent p-1.5 rounded-xl shadow-lg shadow-primary/20">
            <Zap className="size-6 text-white" />
          </div>
          <span className="group-data-[collapsible=icon]:hidden uppercase tracking-tighter logo-gradient">Nutri AI</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu className="px-3 gap-1">
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.url}
                tooltip={item.title}
                className="h-11 px-4 hover:bg-sidebar-accent transition-all data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
              >
                <Link href={item.url}>
                  <item.icon className={`size-5 ${pathname === item.url ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="font-bold uppercase tracking-widest text-[10px]">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarSeparator className="mb-4" />
        <SidebarMenu className="px-2">
          <SidebarMenuItem>
            <SidebarMenuButton 
              asChild 
              isActive={pathname === "/profile"} 
              tooltip="Profile"
              className="h-10 data-[active=true]:text-accent"
            >
              <Link href="/profile" className="flex items-center gap-3">
                <User className="size-5" />
                <span className="group-data-[collapsible=icon]:hidden font-bold uppercase tracking-widest text-[10px]">Profile</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton 
              asChild 
              isActive={pathname === "/settings"} 
              tooltip="Settings"
              className="h-10"
            >
              <Link href="/settings" className="flex items-center gap-3">
                <Settings className="size-5" />
                <span className="group-data-[collapsible=icon]:hidden font-bold uppercase tracking-widest text-[10px]">Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
