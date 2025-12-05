"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import SchoolsPage from "@/components/MainPages/schools";
import PaymentsPage from "@/components/MainPages/payments";
import LeadsPage from "@/components/MainPages/leads";
import ServiceClientsPage from "@/components/MainPages/serviceClients";
import DashboardPage from "@/components/MainPages/dashboard";
import AdminUsersPage from "@/components/MainPages/adminUsers";
import AdminLogsPage from "@/components/MainPages/adminLogs";
import Button from "@/components/Button";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        isSuperAdmin={true}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Menu Button */}
        <Button
          onClick={() => setIsMobileMenuOpen(true)}
          variant="primary"
          size="md"
          icon={<Menu size={24} className="text-gray-600" />}
          className="lg:hidden block"
        >
          Menu
        </Button>
        {/* Header */}
        <Header />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-8xl mx-auto ">
            {activeTab === "dashboard" && <DashboardPage />}
            {activeTab === "schools" && <SchoolsPage />}
            {activeTab === "payments" && <PaymentsPage />}
            {activeTab === "leads" && <LeadsPage />}
            {activeTab === "serviceClient" && <ServiceClientsPage />}
            {activeTab === "adminUsers" && <AdminUsersPage />}
            {activeTab === "adminLogs" && <AdminLogsPage />}
          </div>
        </main>
      </div>
    </div>
  );
}
