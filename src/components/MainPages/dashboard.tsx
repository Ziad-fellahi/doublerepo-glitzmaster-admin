"use client";

import TitleHeader from "../TitleHeader";
import {
  TrendingUp,
  TrendingDown,
  School,
  CreditCard,
  Users,
  Headset,
} from "lucide-react";
import { Table } from "../Table";
import Button from "../Button";
import { Eye } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  trend: "up" | "down";
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon,
  trend,
}) => {
  return (
    <div className="bg-gray-50 rounded-lg p-6  ">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        <div
          className={`flex items-center gap-1 text-sm ${
            trend === "up" ? "text-green-600" : "text-red-600"
          }`}
        >
          {trend === "up" ? (
            <TrendingUp size={16} />
          ) : (
            <TrendingDown size={16} />
          )}
          <span>{Math.abs(change)}%</span>
        </div>
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const stats = [
    {
      title: "Total des Écoles",
      value: "156",
      change: 12,
      icon: <School size={20} />,
      trend: "up" as const,
    },
    {
      title: "Paiements ce Mois",
      value: "€24,850",
      change: 8,
      icon: <CreditCard size={20} />,
      trend: "up" as const,
    },
    {
      title: "Nouveaux Leads",
      value: "342",
      change: -5,
      icon: <Users size={20} />,
      trend: "down" as const,
    },
    {
      title: "Tickets Ouverts",
      value: "23",
      change: -15,
      icon: <Headset size={20} />,
      trend: "down" as const,
    },
  ];

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-6">
      <TitleHeader
        title="Tableau de Bord"
        subtitle="Vue d'ensemble de votre plateforme"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Activité Récente
        </h2>
        <Table>
          <Table.Head>
            <Table.HeadCell>Type</Table.HeadCell>
            <Table.HeadCell>Description</Table.HeadCell>
            <Table.HeadCell>École</Table.HeadCell>
            <Table.HeadCell>Date</Table.HeadCell>
            <Table.HeadCell>Actions</Table.HeadCell>
          </Table.Head>
          <Table.Body>
            {[
              {
                type: "Paiement",
                desc: "Nouveau paiement reçu",
                school: "Govo Ermont",
                date: "2025-01-15 10:30",
              },
              {
                type: "Lead",
                desc: "Nouveau lead créé",
                school: "Auto École Paris",
                date: "2025-01-15 09:15",
              },
              {
                type: "Utilisateur",
                desc: "Nouvel utilisateur ajouté",
                school: "École de Conduite Lyon",
                date: "2025-01-14 16:45",
              },
              {
                type: "Support",
                desc: "Ticket résolu",
                school: "Govo Ermont",
                date: "2025-01-14 14:20",
              },
            ].map((activity, index) => (
              <Table.Row key={index} id={`activity-${index}`}>
                <Table.Cell>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-800">
                    {activity.type}
                  </span>
                </Table.Cell>
                <Table.Cell>{activity.desc}</Table.Cell>
                <Table.Cell>{activity.school}</Table.Cell>
                <Table.Cell>{activity.date}</Table.Cell>
                <Table.Cell>
                  <Button icon={<Eye size={16} />} size="sm" variant="ghost">
                    Voir
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
    </section>
  );
}
