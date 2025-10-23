"use client";
import React from "react";
import { DoorOpen, School, CreditCard, User, Headset, X } from "lucide-react";
import Button from "./Button";
import Image from "next/image";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isMobileMenuOpen?: boolean;
  onMobileMenuClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  isMobileMenuOpen = false,
  onMobileMenuClose,
}) => {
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

  const handleTabClick = (tab: string) => {
    onTabChange(tab);
    if (onMobileMenuClose) {
      onMobileMenuClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/10 z-40 lg:hidden"
          onClick={onMobileMenuClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed lg:static inset-y-0 right-0 lg:left-0 z-50
          w-64 bg-white h-screen flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${
            isMobileMenuOpen
              ? "translate-x-0"
              : "translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* Mobile Close Button */}
        <div className="lg:hidden absolute top-4 right-4">
          <Button variant="ghost" size="sm" onClick={onMobileMenuClose}>
            <X size={20} />
          </Button>
        </div>

        {/* Logo */}
        <div className="p-6 border-gray-100">
          <Image
            src="/logos/logo.svg"
            alt="logo"
            width={150}
            height={150}
            className="object-contain mx-auto"
          />
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.id}>
                <Button
                  onClick={() => handleTabClick(item.id)}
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
    </>
  );
};

export default Sidebar;
