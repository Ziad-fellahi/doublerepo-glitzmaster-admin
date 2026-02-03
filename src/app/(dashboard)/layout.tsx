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
    <SidebarProvider
      style={
        {
          "--sidebar-width": "max(10vw, 12rem)",
          "--sidebar-width-icon": "4rem",
        } as React.CSSProperties
      }
    >
      <AppSidebar isSuperAdmin={true} />
      <SidebarInset className="min-w-0 flex flex-1 flex-col overflow-hidden">
        {/* Mobile: header with menu trigger - only on mobile */}
        <header className="flex shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 py-2 lg:hidden">
          <SidebarTrigger className="shrink-0" />
          <span className="min-w-0 truncate text-sm font-semibold text-gray-900">
            Glitz Master
          </span>
        </header>

        {/* Main: right side - header row + page content */}
        <main className="flex min-w-0 flex-1 flex-col overflow-x-auto overflow-y-auto bg-gray-50">
          {/* Header: search, date, notifications - right side only */}
          <div className="shrink-0 rounded-t-xl bg-white shadow-sm lg:mx-4 lg:mt-2 lg:rounded-xl">
            <Header />
          </div>
          {/* Page content - right side */}
          <div className="flex-1 p-4 lg:px-6 lg:pb-6">
            <div className="mx-auto w-full max-w-[90rem] rounded-xl">
              {children}
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
