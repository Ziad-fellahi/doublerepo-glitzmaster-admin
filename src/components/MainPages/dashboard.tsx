"use client";

import TitleHeader from "../TitleHeader";
import {
  TrendingUp,
  TrendingDown,
  School,
  CreditCard,
  Users,
  Headset,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Table } from "../Table";
import Button from "../Button";
import { Eye } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import Cookies from "js-cookie";
import { API_BASE_URL } from "@/services/api";

interface StatCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  trend: "up" | "down";
  bgColor?: string;
}

interface SchoolSummary {
  _id: string;
  createdAt?: string | null;
}

interface PaymentSummary {
  amount: number | string;
  paidDate?: string | null;
  createdAt?: string | null;
}

interface SupportTicket {
  _id: string;
  createdAt?: string;
  status?: string;
}

interface RecentActivityItem {
  id: string;
  type: "Paiement" | "Lead" | "Utilisateur" | "Support";
  desc: string;
  school: string;
  date: string;
}

// Function to format ISO date to YYYY-MM-DD HH:mm:ss
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch {
    return dateString;
  }
};

const translatePaymentDescription = (description: string): string => {
  const normalized = description.trim().toLowerCase();

  const replacements: Array<[RegExp, string]> = [
    [/\bpayment\b/gi, "paiement"],
    [/\bstatus\b/gi, "statut"],
    [/\bchanged\b/gi, "modifié"],
    [/\bupdated\b/gi, "mis à jour"],
    [/\bto\b/gi, "à"],
    [/\bfrom\b/gi, "de"],
    [/\bpaid\b/gi, "payé"],
    [/\bpending\b/gi, "en attente"],
    [/\blate\b/gi, "en retard"],
    [/\boverdue\b/gi, "en retard"],
    [/\bfailed\b/gi, "échoué"],
    [/\bcancelled\b/gi, "annulé"],
    [/\bcreated\b/gi, "créé"],
  ];

  let translated = normalized;
  for (const [pattern, value] of replacements) {
    translated = translated.replace(pattern, value);
  }

  if (!translated) {
    return description;
  }

  return translated.charAt(0).toUpperCase() + translated.slice(1);
};

const formatActivityDescription = (activity: RecentActivityItem): string => {
  if (activity.type !== "Paiement") {
    return activity.desc;
  }

  return translatePaymentDescription(activity.desc);
};

const getPaymentDescriptionColor = (description: string): string => {
  const normalized = description.toLowerCase();

  if (normalized.includes("retard") || normalized.includes("late") || normalized.includes("overdue")) {
    return "text-red-700 bg-red-50 border-red-200";
  }

  if (normalized.includes("attente") || normalized.includes("pending")) {
    return "text-amber-700 bg-amber-50 border-amber-200";
  }

  if (normalized.includes("payé") || normalized.includes("paid")) {
    return "text-green-700 bg-green-50 border-green-200";
  }

  return "text-gray-700 bg-gray-50 border-gray-200";
};

const getActivityDescriptionColor = (activity: RecentActivityItem): string => {
  if (activity.type === "Paiement") {
    return getPaymentDescriptionColor(formatActivityDescription(activity));
  }

  const typeColors = {
    Lead: "text-green-700 bg-green-50 border-green-200",
    Utilisateur: "text-violet-700 bg-violet-50 border-violet-200",
    Support: "text-rose-700 bg-rose-50 border-rose-200",
  };

  return typeColors[activity.type] || "text-gray-700 bg-gray-50 border-gray-200";
};

const getActivityTypeColor = (
  type: RecentActivityItem["type"]
): { bg: string; text: string; border: string } => {
  const colors = {
    Paiement: {
      bg: "bg-blue-100",
      text: "text-blue-700",
      border: "border-blue-200",
    },
    Lead: {
      bg: "bg-green-100",
      text: "text-green-700",
      border: "border-green-200",
    },
    Utilisateur: {
      bg: "bg-violet-100",
      text: "text-violet-700",
      border: "border-violet-200",
    },
    Support: {
      bg: "bg-rose-100",
      text: "text-rose-700",
      border: "border-rose-200",
    },
  };

  return colors[type];
};

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon,
  trend,
}) => {
  return (
    <div className="group rounded-xl border border-gray-200 bg-gradient-to-b from-white to-gray-50 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {title}
        </h3>
        <div className="rounded-lg bg-indigo-100 p-2.5 text-indigo-600 transition-colors group-hover:bg-indigo-200">
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="text-3xl font-bold leading-none text-gray-900">
          {value}
        </span>
        <div
          className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
            trend === "up"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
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
  const [totalSchools, setTotalSchools] = useState<number | null>(null);
  const [paymentsThisMonth, setPaymentsThisMonth] = useState<number | null>(null);
  const [schoolsChange, setSchoolsChange] = useState<number>(0);
  const [paymentsChange, setPaymentsChange] = useState<number>(0);
  const [openTickets, setOpenTickets] = useState<number | null>(null);
  const [ticketsChange, setTicketsChange] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>([]);
  const [isLoadingActivity, setIsLoadingActivity] = useState(true);
  const [activityError, setActivityError] = useState<string | null>(null);

  const calculatePercentChange = (current: number, previous: number): number => {
    if (previous === 0) {
      return current === 0 ? 0 : 100;
    }

    return Math.round(((current - previous) / previous) * 100);
  };

  const fetchDashboardStats = async () => {
      setIsRefreshing(true);
      setIsLoadingActivity(true);
      setActivityError(null);
      const token = Cookies.get("token");

      if (!token) {
        setIsRefreshing(false);
        setIsLoadingActivity(false);
        return;
      }

      try {
        const [schoolsRes, paymentsRes, recentActivityRes, ticketsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/schools`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/api/payments/all`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/api/dashboard/recent-activity?limit=10`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/api/contact`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (schoolsRes.ok) {
          const schoolsData = await schoolsRes.json();
          const schoolsArray: SchoolSummary[] = Array.isArray(schoolsData)
            ? schoolsData
            : Array.isArray(schoolsData?.data)
            ? schoolsData.data
            : [];

          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          const previousMonthDate = new Date(currentYear, currentMonth - 1, 1);
          const previousMonth = previousMonthDate.getMonth();
          const previousMonthYear = previousMonthDate.getFullYear();

          const createdCurrentMonth = schoolsArray.filter((school) => {
            if (!school.createdAt) {
              return false;
            }

            const createdDate = new Date(school.createdAt);
            return (
              createdDate.getMonth() === currentMonth &&
              createdDate.getFullYear() === currentYear
            );
          }).length;

          const createdPreviousMonth = schoolsArray.filter((school) => {
            if (!school.createdAt) {
              return false;
            }

            const createdDate = new Date(school.createdAt);
            return (
              createdDate.getMonth() === previousMonth &&
              createdDate.getFullYear() === previousMonthYear
            );
          }).length;

          setTotalSchools(schoolsArray.length);
          setSchoolsChange(
            calculatePercentChange(createdCurrentMonth, createdPreviousMonth)
          );
        }

        if (paymentsRes.ok) {
          const paymentsData = await paymentsRes.json();
          const paymentsArray: PaymentSummary[] = Array.isArray(paymentsData)
            ? paymentsData
            : Array.isArray(paymentsData?.data)
            ? paymentsData.data
            : [];

          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          const previousMonthDate = new Date(currentYear, currentMonth - 1, 1);
          const previousMonth = previousMonthDate.getMonth();
          const previousMonthYear = previousMonthDate.getFullYear();

          const currentMonthTotal = paymentsArray.reduce((sum, payment) => {
            const referenceDate = payment.paidDate || payment.createdAt;
            if (!referenceDate) {
              return sum;
            }

            const paymentDate = new Date(referenceDate);
            const isCurrentMonth =
              paymentDate.getMonth() === currentMonth &&
              paymentDate.getFullYear() === currentYear;

            return isCurrentMonth ? sum + Number(payment.amount || 0) : sum;
          }, 0);

          const previousMonthTotal = paymentsArray.reduce((sum, payment) => {
            const referenceDate = payment.paidDate || payment.createdAt;
            if (!referenceDate) {
              return sum;
            }

            const paymentDate = new Date(referenceDate);
            const isPreviousMonth =
              paymentDate.getMonth() === previousMonth &&
              paymentDate.getFullYear() === previousMonthYear;

            return isPreviousMonth ? sum + Number(payment.amount || 0) : sum;
          }, 0);

          setPaymentsThisMonth(currentMonthTotal);
          setPaymentsChange(
            calculatePercentChange(currentMonthTotal, previousMonthTotal)
          );
        }

        if (recentActivityRes.ok) {
          const activityData = await recentActivityRes.json();
          const activityArray: RecentActivityItem[] = Array.isArray(activityData)
            ? activityData
            : Array.isArray(activityData?.data)
            ? activityData.data
            : [];

          setRecentActivity(activityArray);
        } else {
          setRecentActivity([]);
          setActivityError("Impossible de charger l'activité récente.");
        }

        // Traitement des tickets de support
        if (ticketsRes.ok) {
          const ticketsData = await ticketsRes.json();
          const ticketsArray: SupportTicket[] = Array.isArray(ticketsData)
            ? ticketsData
            : Array.isArray(ticketsData?.data)
            ? ticketsData.data
            : [];

          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          const previousMonthDate = new Date(currentYear, currentMonth - 1, 1);
          const previousMonth = previousMonthDate.getMonth();
          const previousMonthYear = previousMonthDate.getFullYear();

          // Compter les tickets en attente (status = pending ou non résolu)
          const currentMonthTickets = ticketsArray.filter((ticket) => {
            const isPending = !ticket.status || ticket.status.toLowerCase() !== "resolved";
            if (!ticket.createdAt) return isPending;

            const createdDate = new Date(ticket.createdAt);
            const isCurrentMonth =
              createdDate.getMonth() === currentMonth &&
              createdDate.getFullYear() === currentYear;

            return isPending && isCurrentMonth;
          }).length;

          const previousMonthTickets = ticketsArray.filter((ticket) => {
            const isPending = !ticket.status || ticket.status.toLowerCase() !== "resolved";
            if (!ticket.createdAt) return false;

            const createdDate = new Date(ticket.createdAt);
            const isPreviousMonth =
              createdDate.getMonth() === previousMonth &&
              createdDate.getFullYear() === previousMonthYear;

            return isPending && isPreviousMonth;
          }).length;

          // Compter les tickets actuellement ouverts (non résolus)
          const openTicketsCount = ticketsArray.filter(
            (ticket) => !ticket.status || ticket.status.toLowerCase() !== "resolved"
          ).length;

          setOpenTickets(openTicketsCount);
          setTicketsChange(
            calculatePercentChange(currentMonthTickets, previousMonthTickets)
          );
        }
      } catch (error) {
        console.error("Erreur lors du chargement des stats dashboard:", error);
        setActivityError("Erreur réseau lors du chargement de l'activité récente.");
      } finally {
        setIsRefreshing(false);
        setIsLoadingActivity(false);
      }
    };

  useEffect(() => {
    fetchDashboardStats();

    const refreshInterval = setInterval(() => {
      fetchDashboardStats();
    }, 60000);

    return () => clearInterval(refreshInterval);
  }, []);

  const formatCurrency = (value: number): string =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(value);

  const stats = [
    {
      title: "Total des Écoles",
      value: totalSchools ?? "...",
      change: schoolsChange,
      icon: <School size={20} />,
      trend: schoolsChange >= 0 ? ("up" as const) : ("down" as const),
    },
    {
      title: "Paiements ce Mois",
      value:
        paymentsThisMonth !== null ? formatCurrency(paymentsThisMonth) : "...",
      change: paymentsChange,
      icon: <CreditCard size={20} />,
      trend: paymentsChange >= 0 ? ("up" as const) : ("down" as const),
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
      value: openTickets ?? "...",
      change: ticketsChange,
      icon: <Headset size={20} />,
      trend: ticketsChange >= 0 ? ("up" as const) : ("down" as const),
    },
  ];



  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Tableau de Bord"
          subtitle="Vue complète de votre plateforme"
        />
        <Button
          icon={<RotateCcw size={16} className={isRefreshing ? "animate-spin" : ""} />}
          variant="secondary"
          size="md"
          onClick={fetchDashboardStats}
          disabled={isRefreshing}
        >
          Actualiser
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-all"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {stat.title}
              </p>
              <div className="rounded-lg bg-indigo-100 p-2.5 text-indigo-600">
                {stat.icon}
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-3">{stat.value}</p>
            <div
              className={`flex items-center gap-1 text-xs font-semibold ${
                stat.trend === "up"
                  ? "text-emerald-700"
                  : "text-red-700"
              }`}
            >
              {stat.trend === "up" ? (
                <ArrowUpRight size={16} />
              ) : (
                <ArrowDownRight size={16} />
              )}
              {Math.abs(stat.change)}% vs dernier mois
            </div>
          </div>
        ))}
      </div>



      {/* Recent Activity */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-6 w-1 rounded-full bg-indigo-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            Activité Récente
          </h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <Table.Head>
              <Table.HeadCell>Type</Table.HeadCell>
              <Table.HeadCell>Description</Table.HeadCell>
              <Table.HeadCell>École</Table.HeadCell>
              <Table.HeadCell>Date</Table.HeadCell>
              <Table.HeadCell>Actions</Table.HeadCell>
            </Table.Head>
            <Table.Body>
              {isLoadingActivity ? (
                <Table.Row>
                  <Table.Cell className="text-center py-8 text-gray-500">
                    Chargement...
                  </Table.Cell>
                </Table.Row>
              ) : activityError ? (
                <Table.Row>
                  <Table.Cell className="text-center py-8 text-red-600">
                    {activityError}
                  </Table.Cell>
                </Table.Row>
              ) : recentActivity.length === 0 ? (
                <Table.Row>
                  <Table.Cell className="text-center py-8 text-gray-500">
                    Aucune activité récente
                  </Table.Cell>
                </Table.Row>
              ) : (
                recentActivity.map((activity, index) => (
                  <Table.Row
                    key={activity.id || `activity-${index}`}
                    id={activity.id || `activity-${index}`}
                    className="hover:bg-indigo-50/30 transition-colors duration-200 cursor-pointer"
                  >
                    <Table.Cell>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                          getActivityTypeColor(activity.type).bg
                        } ${getActivityTypeColor(activity.type).text} ${getActivityTypeColor(activity.type).border}`}
                      >
                        {activity.type}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <span
                        className={`inline-flex rounded-md border px-2.5 py-1 text-sm font-medium ${getActivityDescriptionColor(activity)}`}
                      >
                        {formatActivityDescription(activity)}
                      </span>
                    </Table.Cell>
                    <Table.Cell>{activity.school}</Table.Cell>
                    <Table.Cell>{formatDate(activity.date)}</Table.Cell>
                    <Table.Cell>
                      <Button icon={<Eye size={16} />} size="sm" variant="ghost">
                        Voir
                      </Button>
                    </Table.Cell>
                  </Table.Row>
                ))
              )}
            </Table.Body>
          </Table>
        </div>
      </div>
    </div>
  );
}
