"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Search, X } from "lucide-react";

const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Mock search results - replace with actual API call
  const mockSchools = [
    { id: 1, name: "École Primaire Saint-Joseph", location: "Paris" },
    { id: 2, name: "École Secondaire Jean-Baptiste", location: "Lyon" },
    { id: 3, name: "École Maternelle Les Petits Anges", location: "Marseille" },
    { id: 4, name: "Collège Victor Hugo", location: "Bordeaux" },
    { id: 5, name: "Lycée Marie Curie", location: "Toulouse" },
  ];

  // Filter schools based on search query
  const filteredSchools = searchQuery
    ? mockSchools.filter((school) =>
        school.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsDropdownOpen(value.length > 0);
  };

  const handleSelectSchool = (school: {
    id: number;
    name: string;
    location: string;
  }) => {
    setSearchQuery(school.name);
    setIsDropdownOpen(false);
    // Add your selection logic here (e.g., navigate to school page)
    console.log("Selected school:", school);
  };

  const handleCloseDropdown = () => {
    setIsDropdownOpen(false);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setIsDropdownOpen(false);
  };

  return (
    <div className="w-full px-2 py-2 lg:px-4 lg:py-3">
      <div className="flex min-w-0 items-center justify-between gap-3">
        {/* Mobile: User Profile & Notifications on Left */}
        <div className="flex shrink-0 lg:hidden items-center gap-2">
          {/* User Profile */}
          <button className="w-9 h-9 bg-linear-to-br from-indigo-400 to-indigo-600 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow">
            <span className="text-white text-sm font-semibold">U</span>
          </button>

          {/* Notification Bell */}
          <button className="relative p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
        </div>

        {/* Desktop: Date */}
        <div className="items-center space-x-2 text-gray-900 hidden lg:flex">
          <span className="font-semibold capitalize text-sm">{today}</span>
        </div>

        {/* Desktop: Right Icons */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {/* Notification Bell */}
          <button className="relative p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile */}
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-9 h-9 bg-linear-to-br from-indigo-400 to-indigo-600 rounded-full flex items-center justify-center shadow-sm">
              <span className="text-white text-sm font-semibold">U</span>
            </div>
            <div className="text-left hidden xl:block">
              <p className="text-sm font-semibold text-gray-900">Utilisateur</p>
              <p className="text-xs text-gray-500">Administrateur</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
