"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  DoorOpen,
  School,
  CreditCard,
  User,
  Headset,
  X,
  LayoutDashboard,
  Users,
  FileText,
  Shield,
  BookA,
  ChevronLeft,
  ChevronRight,
  GripVertical,
} from "lucide-react";
import Button from "./Button";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  isMobileMenuOpen?: boolean;
  onMobileMenuClose?: () => void;
  isSuperAdmin?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: (collapsed: boolean) => void;
  width?: number;
  onWidthChange?: (width: number) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isMobileMenuOpen = false,
  onMobileMenuClose,
  isSuperAdmin = true,
  isCollapsed = false,
  onToggleCollapse,
  width = 256,
  onWidthChange,
}) => {
  const pathname = usePathname();
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const MIN_WIDTH = 64;
  const MAX_WIDTH = 400;
  const COLLAPSE_THRESHOLD = 200; // Auto-collapse when resized below this width

  const menuItems = [
    {
      id: "dashboard",
      label: "Tableau de Bord",
      icon: <LayoutDashboard size={16} />,
      href: "/dashboard",
    },
    {
      id: "schools",
      label: "Auto Écoles",
      icon: <School size={16} />,
      href: "/schools",
    },
    {
      id: "payments",
      label: "Paiments",
      icon: <CreditCard size={16} />,
      href: "/payments",
    },
    {
      id: "leads",
      label: "Leads",
      icon: <User size={16} />,
      href: "/leads",
    },
    {
      id: "serviceClient",
      label: "Service Clients",
      icon: <Headset size={16} />,
      href: "/service-clients",
    },
    {
      id: "admin-code",
      label: "Code de la route",
      icon: <BookA size={16} />,
      href: "/admin-code",
    },
  ];

  const superAdminItems = [
    {
      id: "adminUsers",
      label: "Gestion Utilisateurs",
      icon: <Users size={16} />,
      href: "/admin/users",
    },
    {
      id: "adminLogs",
      label: "Journaux d'Activité",
      icon: <FileText size={16} />,
      href: "/admin/logs",
    },
  ];

  // Handle mouse resize
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const newWidth = e.clientX;

      // Auto-collapse when resizing below threshold
      if (newWidth < COLLAPSE_THRESHOLD) {
        onToggleCollapse?.(true);
      } else if (newWidth >= COLLAPSE_THRESHOLD && newWidth <= MAX_WIDTH) {
        // Auto-expand when resizing above threshold
        if (isCollapsed) {
          onToggleCollapse?.(false);
        }
        onWidthChange?.(newWidth);
      } else if (newWidth > MAX_WIDTH) {
        onWidthChange?.(MAX_WIDTH);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, isCollapsed, onWidthChange, onToggleCollapse]);

  const handleToggle = () => {
    onToggleCollapse?.(!isCollapsed);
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
        ref={sidebarRef}
        style={{ width: isCollapsed ? `${MIN_WIDTH}px` : `${width}px` }}
        className={`
          fixed lg:static inset-y-0 right-0 lg:left-0 z-50
          bg-white h-screen flex flex-col border-r border-gray-200 shadow-lg lg:shadow-none
          transform transition-all duration-300 ease-in-out
          ${
            isMobileMenuOpen
              ? "translate-x-0 w-64!"
              : "translate-x-full lg:translate-x-0"
          }
          ${isResizing ? "select-none" : ""}
        `}
      >
        {/* Mobile Close Button */}
        <div className="lg:hidden absolute top-4 right-4">
          <Button variant="ghost" size="sm" onClick={onMobileMenuClose}>
            <X size={20} />
          </Button>
        </div>

        {/* Desktop Toggle Button */}
        <button
          onClick={handleToggle}
          className="hidden lg:flex absolute -right-3 top-8 z-50 w-7 h-7 bg-white border-2 border-indigo-200 rounded-full items-center justify-center hover:bg-indigo-50 hover:border-indigo-400 active:bg-indigo-100 transition-all shadow-md hover:shadow-lg group"
          title={
            isCollapsed
              ? "Développer la barre latérale"
              : "Réduire la barre latérale"
          }
          aria-label={
            isCollapsed
              ? "Développer la barre latérale"
              : "Réduire la barre latérale"
          }
        >
          {isCollapsed ? (
            <ChevronRight
              size={16}
              className="text-indigo-600 group-hover:translate-x-0.5 transition-transform"
            />
          ) : (
            <ChevronLeft
              size={16}
              className="text-indigo-600 group-hover:-translate-x-0.5 transition-transform"
            />
          )}
        </button>

        {/* Logo */}
        <div className={`p-6 border-gray-100 ${isCollapsed ? "px-2" : ""}`}>
          {isCollapsed ? (
            <div
              className="flex items-center justify-center mx-auto relative group"
              aria-label="Glitz"
              title="Glitz"
            >
              <Image
                src="/logos/logoWithOutName.svg"
                alt="logo"
                width={50}
                height={50}
                className="object-contain mx-auto transition-transform group-hover:scale-110"
              />
              {/* Tooltip for logo */}
              <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-x-1 transition-all duration-200 whitespace-nowrap z-60 top-1/2 -translate-y-1/2 pointer-events-none shadow-lg">
                Glitz Master
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-r-gray-900"></div>
              </div>
            </div>
          ) : (
            <Image
              src="/logos/logo.svg"
              alt="logo"
              width={150}
              height={150}
              className="object-contain mx-auto"
            />
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto overflow-x-visible scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.id} className="relative group">
                <Link
                  href={item.href}
                  onClick={onMobileMenuClose}
                  aria-label={isCollapsed ? item.label : undefined}
                  className="block"
                >
                  <Button
                    variant={pathname === item.href ? "primary" : "ghost"}
                    size="full"
                    icon={item.icon}
                    title={isCollapsed ? item.label : undefined}
                  >
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </Button>
                </Link>
                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-x-1 transition-all duration-200 whitespace-nowrap z-60 top-1/2 -translate-y-1/2 pointer-events-none shadow-lg">
                    {item.label}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-r-gray-900"></div>
                  </div>
                )}
              </li>
            ))}
          </ul>

          {/* Super Admin Section */}
          {isSuperAdmin && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              {!isCollapsed && (
                <div className="flex items-center gap-2 mb-3 px-2">
                  <Shield size={14} className="text-indigo-600" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Super Admin
                  </span>
                </div>
              )}
              {isCollapsed && (
                <div
                  className="flex items-center justify-center mb-3 relative group cursor-help"
                  aria-label="Super Admin"
                >
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <Shield size={16} className="text-indigo-600" />
                  </div>
                  {/* Tooltip for Super Admin badge */}
                  <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-x-1 transition-all duration-200 whitespace-nowrap z-60 shadow-lg">
                    Super Admin
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-r-gray-900"></div>
                  </div>
                </div>
              )}
              <ul className="space-y-1">
                {superAdminItems.map((item) => (
                  <li key={item.id} className="relative group">
                    <Link
                      href={item.href}
                      onClick={onMobileMenuClose}
                      aria-label={isCollapsed ? item.label : undefined}
                      className="block"
                    >
                      <Button
                        variant={pathname === item.href ? "primary" : "ghost"}
                        size="full"
                        icon={item.icon}
                        title={isCollapsed ? item.label : undefined}
                      >
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </Button>
                    </Link>
                    {/* Tooltip for collapsed state */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-x-1 transition-all duration-200 whitespace-nowrap z-60 top-1/2 -translate-y-1/2 pointer-events-none shadow-lg">
                        {item.label}
                        <div className="absolute right-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-r-gray-900"></div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </nav>

        {/* Log Out */}
        <div className="px-4 pb-6 border-t border-gray-200 pt-4 mt-auto">
          <div className="relative group">
            <Button
              variant="danger"
              size="full"
              icon={<DoorOpen size={16} />}
              link="/login"
              title={isCollapsed ? "Deconnexion" : undefined}
            >
              {!isCollapsed && <span className="truncate">Deconnexion</span>}
            </Button>
            {/* Tooltip for logout button */}
            {isCollapsed && (
              <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-x-1 transition-all duration-200 whitespace-nowrap z-60 top-1/2 -translate-y-1/2 pointer-events-none shadow-lg">
                Deconnexion
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-r-gray-900"></div>
              </div>
            )}
          </div>
        </div>

        {/* Resize Handle - Desktop Only */}
        {!isCollapsed && (
          <div
            className="hidden lg:block absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-indigo-400 active:bg-indigo-600 transition-colors group"
            onMouseDown={handleMouseDown}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-16 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-transparent via-indigo-50 to-indigo-100 rounded-l-lg">
              <GripVertical size={14} className="text-indigo-600" />
            </div>
          </div>
        )}

        {/* Resizing Indicator */}
        {isResizing && (
          <div className="hidden lg:block absolute inset-0 bg-indigo-50 bg-opacity-20 pointer-events-none" />
        )}
      </div>
    </>
  );
};

export default Sidebar;
