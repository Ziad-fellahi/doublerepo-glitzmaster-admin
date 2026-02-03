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
  SidebarTrigger,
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
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2">
              <SidebarMenuButton
                size="lg"
                asChild
                className="group flex-1 hover:bg-transparent active:bg-transparent data-[collapsible=icon]:p-0!"
              >
                <Link
                  href="/dashboard"
                  className="flex items-center justify-center py-2"
                >
                  {/* Full logo when sidebar expanded */}
                  <Image
                    src="/logos/logo.svg"
                    alt="Glitz"
                    width={160}
                    height={44}
                    className="h-10 w-auto object-contain transition-opacity duration-200 group-data-[collapsible=icon]:hidden"
                    priority
                    unoptimized
                  />
                  {/* Icon logo when sidebar collapsed */}
                  <Image
                    src="/logos/logoWithOutName.svg"
                    alt="Glitz"
                    width={40}
                    height={40}
                    className="hidden size-9 object-contain transition-opacity duration-200 group-data-[collapsible=icon]:block"
                    unoptimized
                  />
                </Link>
              </SidebarMenuButton>
              <SidebarTrigger className="shrink-0" />
            </div>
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
