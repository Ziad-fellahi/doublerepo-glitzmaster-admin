"use client";
import React from "react";
import { DoorOpen, School, CreditCard, User, Headset } from "lucide-react";
import Button from "./Button";
import Image from "next/image";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const menuItems = [
    { id: "schools", label: "Auto Écoles", icon: <School size={16} /> },
    { id: "payments", label: "Paiments", icon: <CreditCard size={16} /> },
    { id: "leads", label: "Leads", icon: <User size={16} /> },
    {
      id: "serviceClient",
      label: "Service Clients",
      icon: <Headset size={16} />,
    },
  ];

  return (
    <div className="w-64 bg-white h-screen  flex flex-col">
      {/* Logo */}
      <div className="p-6  border-gray-100">
        <Image src="/logos/logo.svg" alt="logo" width={100} height={100} />
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <Button
                onClick={() => onTabChange(item.id)}
                variant={activeTab === item.id ? "primary" : "ghost"}
                size="full"
                icon={item.icon}
              >
                {item.label}
              </Button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Log Out */}
      <div className="px-4 pb-6">
        <Button variant="danger" size="full" icon={<DoorOpen size={16} />}>
          Deconnexion
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;
