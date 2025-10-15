"use client";

import React, { useState } from "react";

interface Order {
  id: string;
  orderDate: string;
  productName: string;
  price: string;
  status: "Delivered" | "Pending" | "Cancelled";
}

const OrdersTable: React.FC = () => {
  const [activeTab, setActiveTab] = useState("All Orders");

  const orders: Order[] = [
    {
      id: "#123245",
      orderDate: "14-12-2020",
      productName: "Decorative box",
      price: "125 USD",
      status: "Delivered",
    },
    {
      id: "#678457",
      orderDate: "13-12-2020",
      productName: "Plantation box",
      price: "120 USD",
      status: "Cancelled",
    },
    {
      id: "#123245",
      orderDate: "12-12-2020",
      productName: "Camera film",
      price: "156 USD",
      status: "Delivered",
    },
    {
      id: "#123245",
      orderDate: "12-12-2020",
      productName: "Camera film",
      price: "156 USD",
      status: "Delivered",
    },
    {
      id: "#87245",
      orderDate: "10-12-2020",
      productName: "Visual lace",
      price: "125 USD",
      status: "Delivered",
    },
    {
      id: "#273245",
      orderDate: "11-11-2020",
      productName: "Decorative box",
      price: "180 USD",
      status: "Pending",
    },
    {
      id: "#789245",
      orderDate: "10-11-2020",
      productName: "Decorative box",
      price: "190 USD",
      status: "Delivered",
    },
  ];

  const tabs = [
    "All Orders",
    "Pending Orders",
    "Delivered Orders",
    "Booked Orders",
    "Cancelled Orders",
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Delivered":
        return <span className="text-green-600">✅</span>;
      case "Pending":
        return <span className="text-orange-600">⏳</span>;
      case "Cancelled":
        return <span className="text-red-600">❌</span>;
      default:
        return "";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "text-green-600 bg-green-50";
      case "Pending":
        return "text-orange-600 bg-orange-50";
      case "Cancelled":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm">
      {/* Section Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h2 className="text-2xl font-bold text-gray-800">Orders</h2>
            <span className="text-2xl">😊</span>
          </div>
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button className="px-3 py-1 text-sm font-medium text-white bg-indigo-600 rounded-md">
              Daily
            </button>
            <button className="px-3 py-1 text-sm font-medium text-gray-600 hover:text-gray-900">
              Monthly
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 lg:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center space-x-2">
                  <span>Order ID</span>
                  <span className="text-gray-400">🔽</span>
                </div>
              </th>
              <th className="px-4 lg:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center space-x-2">
                  <span>📅</span>
                  <span className="hidden sm:inline">Ordered Date</span>
                </div>
              </th>
              <th className="px-4 lg:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center space-x-2">
                  <span>📦</span>
                  <span className="hidden sm:inline">Product Name</span>
                </div>
              </th>
              <th className="px-4 lg:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center space-x-2">
                  <span>💲</span>
                  <span className="hidden sm:inline">Price</span>
                </div>
              </th>
              <th className="px-4 lg:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center space-x-2">
                  <span>📊</span>
                  <span>Status</span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map((order, index) => (
              <tr key={index} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {order.id}
                </td>
                <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className="hidden sm:inline">{order.orderDate}</span>
                  <span className="sm:hidden text-xs">
                    {order.orderDate.slice(0, 5)}
                  </span>
                </td>
                <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <span className="hidden sm:inline">{order.productName}</span>
                  <span className="sm:hidden text-xs truncate max-w-[100px]">
                    {order.productName}
                  </span>
                </td>
                <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                  {order.price}
                </td>
                <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                  <div
                    className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusIcon(order.status)}
                    <span>{order.status}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrdersTable;
