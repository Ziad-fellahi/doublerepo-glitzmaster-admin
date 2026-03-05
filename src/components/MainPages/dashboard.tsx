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
import Button from "../Button";
import { Eye } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import Cookies from "js-cookie";
import { API_BASE_URL } from "@/services/api";
import { motion } from "framer-motion";
import {
  containerVariants,
  statCardVariants,
  sectionFadeVariants,
  AnimatedDiv,
} from "@/lib/animations";
import AnimatedNumber, { type AnimatedNumberFormat } from "@/components/AnimatedNumber";
import RecentActivityTable from "@/components/RecentActivityTable";
import { getLogs, ActivityLog } from "@/services/logsService";

interface StatCardProps {
  title: string;
  value: string | number;
  valueFormat?: AnimatedNumberFormat;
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


const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  valueFormat = "plain",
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
          {typeof value === 'number' ? (
            <AnimatedNumber value={value} format={valueFormat} />
          ) : (
            value
          )}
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
          <AnimatedNumber value={Math.abs(change)} format="percent" />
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
  const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);
  const [isLoadingActivity, setIsLoadingActivity] = useState(true);
  const [activityError, setActivityError] = useState<string | null>(null);

  const calculatePercentChange = (current: number, previous: number): number => {
    if (previous === 0) {
      return current === 0 ? 0 : 100;
    }

    return Math.round(((current - previous) / previous) * 100);
  };

  const fetchRecentActivity = async (showLoader = false) => {
    if (showLoader) {
      setIsLoadingActivity(true);
    }

    const token = Cookies.get("token");
    if (!token) {
      if (showLoader) {
        setIsLoadingActivity(false);
      }
      return;
    }

    try {
      const logsData = await getLogs(5);
      setRecentActivity(Array.isArray(logsData) ? logsData : []);
      setActivityError(null);
    } catch (error) {
      console.error("Erreur lors du chargement des logs récents:", error);
      setActivityError("Erreur réseau lors du chargement de l'activité récente.");
    } finally {
      if (showLoader) {
        setIsLoadingActivity(false);
      }
    }
  };

  const fetchDashboardStats = async () => {
      setIsRefreshing(true);
      const token = Cookies.get("token");

      if (!token) {
        setIsRefreshing(false);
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
      } finally {
        setIsRefreshing(false);
      }
    };

  const handleRefresh = async () => {
    await Promise.all([fetchDashboardStats(), fetchRecentActivity(true)]);
  };

  useEffect(() => {
    fetchDashboardStats();
    fetchRecentActivity(true);

    const statsRefreshInterval = setInterval(() => {
      fetchDashboardStats();
    }, 60000);

    const logsRefreshInterval = setInterval(() => {
      fetchRecentActivity();
    }, 15000);

    return () => {
      clearInterval(statsRefreshInterval);
      clearInterval(logsRefreshInterval);
    };
  }, []);

  const stats = [
    {
      title: "Total des Écoles",
      value: totalSchools ?? "...",
      valueFormat: "plain" as const,
      change: schoolsChange,
      icon: <School size={20} />,
      trend: schoolsChange >= 0 ? ("up" as const) : ("down" as const),
    },
    {
      title: "Paiements ce Mois",
      value: paymentsThisMonth ?? "...",
      valueFormat: "currency" as const,
      change: paymentsChange,
      icon: <CreditCard size={20} />,
      trend: paymentsChange >= 0 ? ("up" as const) : ("down" as const),
    },
    {
      title: "Nouveaux Leads",
      value: 342,
      valueFormat: "plain" as const,
      change: -5,
      icon: <Users size={20} />,
      trend: "down" as const,
    },
    {
      title: "Tickets Ouverts",
      value: 23,
      valueFormat: "plain" as const,
      change: -15,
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
          onClick={handleRefresh}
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
          <h2 className="text-xl font-semibold text-gray-900">
            Activités récentes
          </h2>
        </div>
        <div className="space-y-4">
          <RecentActivityTable
            logs={recentActivity}
            isLoading={isLoadingActivity}
            error={activityError}
            limit={5}
            emptyText="Aucune activité récente"
          />

          <div className="flex justify-end">
            <Button variant="ghost" size="sm" link="/admin/logs">
              Voir tout
            </Button>
          </div>
        </div>
      </AnimatedDiv>
    </section>
  );
}
