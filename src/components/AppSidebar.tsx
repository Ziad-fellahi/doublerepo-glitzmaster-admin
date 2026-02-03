"use client";

import * as React from "react";
import {
  DoorOpen,
  School,
  CreditCard,
  User,
  Headset,
  LayoutDashboard,
  Users,
  FileText,
  Shield,
  BookA,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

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
  SidebarRail,
} from "@/components/ui/sidebar";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  isSuperAdmin?: boolean;
}

export function AppSidebar({ isSuperAdmin = true, ...props }: AppSidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    {
      id: "dashboard",
      label: "Tableau de Bord",
      icon: LayoutDashboard,
      href: "/dashboard",
    },
    {
      id: "schools",
      label: "Auto Écoles",
      icon: School,
      href: "/schools",
    },
    {
      id: "payments",
      label: "Paiments",
      icon: CreditCard,
      href: "/payments",
    },
    {
      id: "leads",
      label: "Leads",
      icon: User,
      href: "/leads",
    },
    {
      id: "serviceClient",
      label: "Service Clients",
      icon: Headset,
      href: "/service-clients",
    },
    {
      id: "admin-code",
      label: "Code de la route",
      icon: BookA,
      href: "/admin-code",
    },
  ];

  const superAdminItems = [
    {
      id: "adminUsers",
      label: "Gestion Utilisateurs",
      icon: Users,
      href: "/admin/users",
    },
    {
      id: "adminLogs",
      label: "Journaux d'Activité",
      icon: FileText,
      href: "/admin/logs",
    },
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-sidebar-border pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="group data-[collapsible=icon]:p-2"
            >
              <Link href="/dashboard" className="flex items-center gap-3">
                {/* Logo container - full width when expanded, square when collapsed */}
                <div className="flex h-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-indigo-50 px-1 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:p-0">
                  {/* Full logo when sidebar expanded */}
                  <Image
                    src="/logos/logo.svg"
                    alt="Glitz Master"
                    width={140}
                    height={36}
                    className="h-8 w-auto max-w-[120px] object-contain object-left group-data-[collapsible=icon]:hidden"
                    priority
                    unoptimized
                  />
                  {/* Icon logo when sidebar collapsed */}
                  <Image
                    src="/logos/logoWithOutName.svg"
                    alt="Glitz"
                    width={32}
                    height={32}
                    className="hidden size-8 object-contain group-data-[collapsible=icon]:block"
                    unoptimized
                  />
                </div>
                <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-semibold">Glitz Master</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Panel Admin
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Super Admin Section */}
        {isSuperAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>
              <Shield className="mr-2 size-4 text-indigo-600" />
              Super Admin
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {superAdminItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <item.icon className="size-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Deconnexion">
              <Link href="/login" className="text-red-600 hover:text-red-700">
                <DoorOpen className="size-4" />
                <span>Deconnexion</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
