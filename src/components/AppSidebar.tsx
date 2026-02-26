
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

import { useRouter } from "next/navigation";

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




  const handleLogout = async () => {
    // 1. On récupère le token directement depuis le cookie pour l'appel API
    // (C'est plus sécurisé que le localStorage)
    const getCookie = (name: string) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(';').shift();
    };

    
    const token = getCookie('token');

    try {
      // 2. Appel au backend pour invalider la version du token côté NestJS
      if (token) {
        await fetch("http://localhost:4000/api/auth/logout", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });
      }
    } catch (err) {
      console.error("Erreur lors de la déconnexion backend:", err);
    } finally {
      // 3. SUPPRESSION DES COOKIES (Le cœur de la sécurité)
      // On expire le token et le refresh_token
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";
      document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";

      // 4. REDIRECTION
      // On recharge la page vers login : le Middleware verra qu'il n'y a plus 
      // de cookie et bloquera tout accès au Dashboard.
      window.location.href = "/login";
    }
  };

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
          <SidebarMenuButton 
            onClick={handleLogout} 
            className="text-red-600 hover:text-red-700 cursor-pointer"
            tooltip="Déconnexion"
          >
            <DoorOpen className="size-4" />
            <span>Déconnexion</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
    
    </Sidebar>
  );
}
