"use client";

import React from "react";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar isSuperAdmin={true} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border bg-background px-4 lg:px-6">
          <SidebarTrigger className="-ml-1" />
          <div className="flex flex-1 items-center min-w-0">
            <Header />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="mx-auto w-full max-w-7xl rounded-lg border border-border bg-background shadow-sm">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
