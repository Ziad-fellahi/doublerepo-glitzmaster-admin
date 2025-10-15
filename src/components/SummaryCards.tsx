"use client";

import React from "react";

interface SummaryCardProps {
  title: string;
  value: string;
  metric: string;
  gradient: string;
  icon: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  metric,
  gradient,
  icon,
}) => {
  return (
    <div className={`${gradient} rounded-xl p-6 shadow-sm`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-3xl font-bold text-gray-800">{value}</span>
        <div className="flex items-center space-x-1 text-sm text-green-600">
          <span>📈</span>
          <span>{metric}</span>
        </div>
      </div>
    </div>
  );
};

const SummaryCards: React.FC = () => {
  const cards = [
    {
      title: "New Orders",
      value: "245",
      metric: "Impression - 20%",
      gradient: "bg-gradient-to-br from-blue-50 to-indigo-50",
      icon: "📦",
    },
    {
      title: "Pending Orders",
      value: "123",
      metric: "Impression - 11%",
      gradient: "bg-gradient-to-br from-indigo-50 to-pink-50",
      icon: "⏳",
    },
    {
      title: "Delivered Orders",
      value: "150",
      metric: "Impression - 18%",
      gradient: "bg-gradient-to-br from-orange-50 to-pink-50",
      icon: "✅",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {cards.map((card, index) => (
        <SummaryCard
          key={index}
          title={card.title}
          value={card.value}
          metric={card.metric}
          gradient={card.gradient}
          icon={card.icon}
        />
      ))}
    </div>
  );
};

export default SummaryCards;
