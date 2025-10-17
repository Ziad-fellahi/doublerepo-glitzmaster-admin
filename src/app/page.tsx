"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import SchoolsPage from "@/components/MainPages/schools";
import PaymentsPage from "@/components/MainPages/payments";
import LeadsPage from "@/components/MainPages/leads";
import ServiceClientsPage from "@/components/MainPages/serviceClients";

export default function Home() {
  const [activeTab, setActiveTab] = useState("schools");

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="hidden lg:block">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-8xl mx-auto ">
            {activeTab === "schools" && <SchoolsPage />}
            {activeTab === "payments" && <PaymentsPage />}
            {activeTab === "leads" && <LeadsPage />}
            {activeTab === "serviceClient" && <ServiceClientsPage />}
          </div>
        </main>
      </div>
    </div>
  );
}
