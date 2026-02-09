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
    <Sidebar {...props}>
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="hover:bg-transparent">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 py-2"
              >
                <Image
                  src="/logos/logo.svg"
                  alt="Glitz"
                  width={160}
                  height={44}
                  className="h-10 w-auto object-contain"
                  priority
                  unoptimized
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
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
    </Sidebar>
  );
}
