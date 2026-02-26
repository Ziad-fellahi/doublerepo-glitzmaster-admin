"use client";

import * as React from "react";
import { useEffect, useState } from "react";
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
  
  // Utilisons un état simple pour éviter l'erreur de rendu serveur
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const menuItems = [
    { id: "dashboard", label: "Tableau de Bord", icon: LayoutDashboard, href: "/dashboard" },
    { id: "schools", label: "Auto Écoles", icon: School, href: "/schools" },
    { id: "payments", label: "Paiments", icon: CreditCard, href: "/payments" },
    { id: "leads", label: "Leads", icon: User, href: "/leads" },
    { id: "serviceClient", label: "Service Clients", icon: Headset, href: "/service-clients" },
    { id: "admin-code", label: "Code de la route", icon: BookA, href: "/admin-code" },
  ];

  const superAdminItems = [
    { id: "adminUsers", label: "Gestion Utilisateurs", icon: Users, href: "/admin/users" },
    { id: "adminLogs", label: "Journaux d'Activité", icon: FileText, href: "/admin/logs" },
  ];

  const handleLogout = async () => {
    const getCookie = (name: string) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(';').shift();
    };

    const token = getCookie('token');

    try {
      if (token) {
        await fetch("http://localhost:4000/api/auth/logout", {
          method: "POST",
          headers: { "Authorization": `Bearer ${token}` },
        });
      }
    } catch (err) {
      console.error("Erreur lors de la déconnexion backend:", err);
    } finally {
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";
      document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";
      localStorage.removeItem("user_prenom");
      localStorage.removeItem("user_nom");
      window.location.href = "/login";
    }
  };

  // Fonction pour récupérer le nom proprement
  const getUserName = () => {
    if (!mounted) return "Chargement...";
    const p = localStorage.getItem("user_prenom");
    const n = localStorage.getItem("user_nom");
    if (!p && !n) return "Utilisateur";
    return `${p || ""} ${n || ""}`.trim();
  };

  return (
    <Sidebar {...props}>
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="hover:bg-transparent">
              <Link href="/dashboard" className="flex items-center gap-2 py-2">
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
          <div className="px-4 pb-4 flex flex-col gap-1">
  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
    Connecté en tant que
  </span>
  <div className="flex items-center gap-2">
    <div className="size-2 rounded-full bg-green-500 animate-pulse" />
    <span className="text-sm font-medium text-sidebar-foreground">
      {mounted ? (
        `${localStorage.getItem("user_prenom") || "Utilisateur"} ${localStorage.getItem("user_nom") || ""}`.trim()
      ) : (
        "Chargement..."
      )}
    </span>
  </div>
</div>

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
