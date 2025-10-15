"use client";
import React from "react";
import { DoorOpen, School, CreditCard } from "lucide-react";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const menuItems = [
    { id: "schools", label: "Auto Écoles", icon: <School size={16} /> },
    { id: "payments", label: "Paiments", icon: <CreditCard size={16} /> },
  ];

  return (
    <div className="w-64 bg-white h-screen  flex flex-col">
      {/* Logo */}
      <div className="p-6  border-gray-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">U</span>
          </div>
          <span className="text-xl font-bold text-gray-800">untlip</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  activeTab === item.id
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Log Out */}
      <div className="px-4 pb-6">
        <button className="w-full flex items-center bg-red-100 space-x-3 px-4 py-3 rounded-lg text-left text-gray-600 hover:bg-red-200 hover:text-gray-900 transition-colors">
          <span className="text-lg">
            <DoorOpen size={16} />
          </span>
          <span className="font-medium">Deconnexion</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
