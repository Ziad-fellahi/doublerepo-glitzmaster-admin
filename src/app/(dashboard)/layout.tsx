"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

function MobileSidebarCloseOnNavigate() {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  React.useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [pathname, isMobile, setOpenMobile]);
  return null;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar isSuperAdmin={true} />
      <MobileSidebarCloseOnNavigate />
      <SidebarInset>
        {/* Mobile header: show menu trigger so users can open the sidebar */}
        <header className="flex lg:hidden sticky top-0 z-10 h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger aria-label="Open menu" />
          <span className=" font-semibold">GLITZ MASTER</span>
        </header>

        <main className="min-w-0 flex-1 overflow-auto p-4 lg:p-18 bg-gray-50">
          <div className="mx-auto w-full max-w-7xl rounded-lg ">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
