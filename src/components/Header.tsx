import React from "react";
import { Bell, Search } from "lucide-react";

const Header: React.FC = () => {
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="bg-white  border-gray-100 px-4 lg:px-6 py-4">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between space-y-4 lg:space-y-0">
        {/* Date */}
        <div className="flex items-center space-x-2 text-gray-900">
          <span className="font-bold capitalize">{today}</span>
        </div>

        {/* Search Bar */}
        <div className="flex-1 w-full lg:max-w-md lg:mx-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Chercher avec le nom de l'école"
              className="w-full pl-4 pr-10 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <Search size={16} />
            </div>
          </div>
        </div>

        {/* Right Icons */}
        <div className=" items-center space-x-4 hidden lg:flex">
          {/* Notification Bell */}
          <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell size={16} />
          </button>

          {/* User Profile */}
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-50 to-indigo-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">U</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
