"use client";

import React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar isSuperAdmin={true} />
      <SidebarInset>
        <main className="min-w-0 flex-1 overflow-auto p-4 lg:p-18 bg-gray-50">
          <div className="mx-auto w-full max-w-7xl rounded-lg ">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
