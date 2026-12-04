import * as React from "react";

import { NavMain } from "@/components/navbar/nav-main";
import { NavUser } from "@/components/navbar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  IconDashboard,
  IconHeartbeat,
  IconReportAnalytics,
  IconSchool,
  IconStethoscope,
  IconUser,
  IconUsers,
  IconUsersGroup,
} from "@tabler/icons-react";

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: IconDashboard,
    },
    {
      title: "Data Warga",
      url: "/warga",
      icon: IconUsersGroup,
    },
    {
      title: "Pemeriksaan Balita",
      url: "/balita",
      icon: IconStethoscope,
    },
    {
      title: "Pemeriksaan Pra Sekolah",
      url: "/prasekolah",
      icon: IconSchool,
    },
    {
      title: "Pemeriksaan Remaja",
      url: "/remaja",
      icon: IconUsers,
    },
    {
      title: "Pemeriksaan Dewasa",
      url: "/dewasa",
      icon: IconUser,
    },
    {
      title: "Laporan",
      url: "/laporan",
      icon: IconReportAnalytics,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Posyandu Sehat">
              <div className="flex cursor-default items-center gap-3 select-none">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <IconHeartbeat className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Posyandu Sehat</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Sistem Informasi
                  </span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
