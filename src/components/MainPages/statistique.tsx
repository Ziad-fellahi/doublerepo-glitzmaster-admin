"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  Clock,
  AlertCircle,
  TrendingUp,
  Building2,
} from "lucide-react";
import TitleHeader from "../TitleHeader";
import AnimatedCounter from "../AnimatedCounter";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend
);

type PaymentStatus = "pending" | "paid" | "overdue";
type PeriodFilter = "month" | "year";

interface RawPayment {
  _id: string;
  amount: number | string;
  status?: string;
  paidDate?: string | null;
  dueDate?: string | null;
  createdAt?: string | null;
  schoolId?: string | { _id?: string };
}

interface RawTicket {
  _id?: string;
  status?: string;
  createdAt?: string | null;
}

const getApiUrl = (): string => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    console.error("⚠️ NEXT_PUBLIC_API_URL non définie dans .env");
    return "";
  }
  return apiUrl.replace(/\/+$/, "");
};

const API_BASE_URL = getApiUrl();

const normalizeStatus = (status?: string): PaymentStatus => {
  const value = (status || "").toLowerCase();
  if (value === "paid" || value === "payé") return "paid";
  if (value === "overdue" || value === "late" || value === "en_retard") return "overdue";
  return "pending";
};

const getMonthKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}`;

const formatMonthLabel = (date: Date) =>
  date.toLocaleDateString("fr-FR", {
    month: "short",
  });

interface StatistiquePageProps {
  embedded?: boolean;
}

export default function StatistiquePage({ embedded = false }: StatistiquePageProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payments, setPayments] = useState<RawPayment[]>([]);
  const [openTickets, setOpenTickets] = useState(0);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("month");

  useEffect(() => {
    const fetchPayments = async () => {
      setIsLoading(true);
      setError(null);

      if (!API_BASE_URL) {
        setError("Configuration API manquante. Vérifiez NEXT_PUBLIC_API_URL.");
        setIsLoading(false);
        return;
      }

      const token = Cookies.get("token")?.trim();
      if (!token) {
        Cookies.remove("token");
        Cookies.remove("refresh_token");
        window.location.href = "/login";
        return;
      }

      try {
        const [paymentsRes, ticketsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/payments/all`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/contact`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (paymentsRes.status === 401 || ticketsRes.status === 401) {
          Cookies.remove("token");
          Cookies.remove("refresh_token");
          localStorage.removeItem("user_prenom");
          localStorage.removeItem("user_nom");
          window.location.href = "/login";
          return;
        }

        if (!paymentsRes.ok) {
          setError(`Erreur serveur ${paymentsRes.status}`);
          setPayments([]);
          return;
        }

        const paymentsResult = await paymentsRes.json();
        const paymentsData: RawPayment[] = Array.isArray(paymentsResult)
          ? paymentsResult
          : Array.isArray(paymentsResult?.data)
          ? paymentsResult.data
          : [];

        setPayments(paymentsData);

        if (ticketsRes.ok) {
          const ticketsResult = await ticketsRes.json();
          const ticketsData: RawTicket[] = Array.isArray(ticketsResult)
            ? ticketsResult
            : Array.isArray(ticketsResult?.data)
            ? ticketsResult.data
            : [];

          const openCount = ticketsData.filter((ticket) => {
            const normalized = String(ticket.status || "").trim().toLowerCase();
            return !normalized || normalized !== "resolved";
          }).length;

          setOpenTickets(openCount);
        } else {
          setOpenTickets(0);
        }
      } catch (fetchError) {
        console.error("Erreur chargement statistiques:", fetchError);
        setError("Impossible de charger les statistiques pour le moment.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const stats = useMemo(() => {
    const filterByPeriod = (date: Date) => {
      const now = new Date();

      if (periodFilter === "month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      if (periodFilter === "year") {
        return date.getFullYear() === now.getFullYear();
      }

      return true;
    };

    const filteredPayments = payments.filter((p) => {
      const date = new Date(p.createdAt || "");
      return filterByPeriod(date);
    });

    const now = new Date();
    const currentMonthKey = getMonthKey(now);
    const previousMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthKey = getMonthKey(previousMonthDate);

    // Create month buckets for charts
    const monthBuckets = Array.from({ length: 6 }).map((_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      return {
        key: getMonthKey(date),
        label: formatMonthLabel(date),
        paid: 0,
        pending: 0,
        overdue: 0,
      };
    });

    let currentPaid = 0;
    let previousPaid = 0;
    let pendingCurrent = 0;
    let overdueCurrent = 0;
    let operationsCurrent = 0;
    let paidOperationsCurrent = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;
    let totalPaid = 0;
    let pendingTotal = 0;
    let overdueTotal = 0;

    filteredPayments.forEach((payment) => {
      const amount = Number(payment.amount || 0);
      const status = normalizeStatus(payment.status);

      const paidDate = payment.paidDate ? new Date(payment.paidDate) : null;
      const dueDate = payment.dueDate
        ? new Date(payment.dueDate)
        : payment.createdAt
        ? new Date(payment.createdAt)
        : null;

      const paidMonth = paidDate ? getMonthKey(paidDate) : null;
      const dueMonth = dueDate ? getMonthKey(dueDate) : null;

      if (status === "paid") {
        totalPaid += amount;
        paidCount += 1;
      }

      if (status === "pending") {
        pendingCount += 1;
        pendingTotal += amount;
      }

      if (status === "overdue") {
        overdueCount += 1;
        overdueTotal += amount;
      }

      if (status === "paid" && paidMonth === currentMonthKey) {
        currentPaid += amount;
      }

      if (status === "paid" && paidMonth === previousMonthKey) {
        previousPaid += amount;
      }

      // Populate monthly buckets
      if (paidMonth) {
        const monthIndex = monthBuckets.findIndex((item) => item.key === paidMonth);
        if (monthIndex >= 0 && status === "paid") {
          monthBuckets[monthIndex].paid += amount;
        }
      }

      if (dueMonth) {
        const monthIndex = monthBuckets.findIndex((item) => item.key === dueMonth);
        if (monthIndex >= 0) {
          if (status === "pending") {
            monthBuckets[monthIndex].pending += amount;
          } else if (status === "overdue") {
            monthBuckets[monthIndex].overdue += amount;
          }
        }
      }

      if (dueDate && filterByPeriod(dueDate)) {
        operationsCurrent += 1;

        if (status === "pending") {
          pendingCurrent += amount;
        }

        if (status === "overdue") {
          overdueCurrent += amount;
        }

        if (status === "paid") {
          paidOperationsCurrent += 1;
        }
      }
    });

    const revenueDiff = currentPaid - previousPaid;
    const revenueDiffPercent = previousPaid > 0 ? Math.round((revenueDiff / previousPaid) * 100) : 0;
    const projectedNet = currentPaid - overdueCurrent;
    const collectionRate = operationsCurrent > 0 ? Math.round((paidOperationsCurrent / operationsCurrent) * 100) : 0;
    const totalSchoolsCount = new Set(
      filteredPayments
        .map((payment) =>
          typeof payment.schoolId === "string" ? payment.schoolId : payment.schoolId?._id
        )
        .filter((id): id is string => Boolean(id))
    ).size;

    return {
      currentPaid,
      previousPaid,
      revenueDiff,
      revenueDiffPercent,
      pendingCurrent,
      overdueCurrent,
      projectedNet,
      collectionRate,
      paidCount,
      pendingCount,
      overdueCount,
      pendingTotal,
      overdueTotal,
      operationsCurrent,
      totalPaid,
      totalSchoolsCount,
      monthBuckets,
    };
  }, [payments, periodFilter]);

  const chartDataSchools = useMemo(() => {
    const months = ["Jan", "Fev", "Mar", "Avr", "May", "Juin"];
    const data = [12, 19, 8, 15, 22, 18];
    
    return {
      labels: months,
      datasets: [
        {
          label: "Nouvelles écoles",
          data: data,
          backgroundColor: "#6366f1",
          borderColor: "#4f46e5",
          borderWidth: 2,
          borderRadius: 8,
        },
      ],
    };
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { font: { size: 12 }, padding: 15 },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className={embedded ? "space-y-4" : "space-y-6"}>
      <div
        className={`flex flex-col gap-4 sm:flex-row sm:items-center ${
          "sm:justify-between"
        }`}
      >
        {!embedded ? (
          <TitleHeader
            title="Statistique"
            subtitle="Filtrez par periode, comparez les statuts de paiement et analysez les graphiques d'evolution"
          />
        ) : (
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-indigo-600" />
            <h2 className="text-xl font-semibold text-gray-900">Statistiques</h2>
          </div>
        )}

        <div className="inline-flex items-center rounded-lg border border-gray-300 bg-white p-1 sm:ml-auto">
          {(["month", "year"] as PeriodFilter[]).map((period) => (
            <button
              key={period}
              onClick={() => setPeriodFilter(period)}
              className={`px-4 py-2 text-sm font-medium transition-colors rounded ${
                periodFilter === period
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:text-gray-900"
              }`}
            >
              {period === "month" ? "Mois" : "Année"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-40 animate-pulse rounded-2xl border border-gray-200 bg-gray-100" />
          ))}
        </div>
      ) : (
        <>
          {/* Main KPI Cards (synchronisees avec la page paiements) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={() => router.push("/schools")}
              className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="p-2 bg-white rounded-lg text-blue-600 shadow-sm"><Building2 size={20}/></div>
              <div>
                <p className="text-xs text-blue-700 font-bold uppercase">Total Auto-écoles</p>
                <p className="text-xl font-black text-blue-900">
                  {stats.totalSchoolsCount || 0}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => router.push("/payments?filter=paid")}
              className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="p-2 bg-white rounded-lg text-green-600 shadow-sm"><TrendingUp size={20}/></div>
              <div>
                <p className="text-xs text-green-700 font-bold uppercase">Encaissé</p>
                <p className="text-xl font-black text-green-900 flex items-baseline gap-1.5">
                  <span><AnimatedCounter value={stats.totalPaid} suffix=" €" /></span>
                  <span className="text-sm font-medium opacity-70">({stats.paidCount})</span>
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => router.push("/payments?filter=pending")}
              className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="p-2 bg-white rounded-lg text-yellow-600 shadow-sm"><Clock size={20}/></div>
              <div>
                <p className="text-xs text-yellow-700 font-bold uppercase">En attente</p>
                <p className="text-xl font-black text-yellow-900 flex items-baseline gap-1.5">
                  <span><AnimatedCounter value={stats.pendingTotal} suffix=" €" /></span>
                  <span className="text-sm font-medium opacity-70">({stats.pendingCount})</span>
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => router.push("/payments?filter=overdue")}
              className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="p-2 bg-white rounded-lg text-red-600 shadow-sm"><AlertCircle size={20}/></div>
              <div>
                <p className="text-xs text-red-700 font-bold uppercase">En retard</p>
                <p className="text-xl font-black text-red-900 flex items-baseline gap-1.5">
                  <span><AnimatedCounter value={stats.overdueTotal} suffix=" €" /></span>
                  <span className="text-sm font-medium opacity-70">({stats.overdueCount})</span>
                </p>
              </div>
            </button>
          </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bar Chart - New Schools */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Nouvelles écoles (6 mois)
          </h3>
          <div style={{ height: "300px" }}>
            <Bar data={chartDataSchools} options={{
              ...chartOptions,
              indexAxis: undefined,
            }} />
          </div>
        </div>

        {/* Doughnut Chart - Status Distribution */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Répartition paiements
          </h3>
          <div style={{ height: "300px" }}>
            <Doughnut
              data={{
                labels: ["Payés", "En attente", "En retard"],
                datasets: [
                  {
                    data: [
                      stats.paidCount || 0,
                      stats.pendingCount || 0,
                      stats.overdueCount || 0,
                    ],
                    backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"],
                    borderColor: ["#16a34a", "#d97706", "#dc2626"],
                    borderWidth: 2,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "bottom" as const,
                    labels: { font: { size: 12 } },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="flex flex-col gap-4">
          {/* Revenue Card */}
          <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-indigo-50 to-indigo-100 p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700 mb-2">
              Revenus estimés
            </p>
            <p className="text-3xl font-bold text-indigo-900 mb-1">
              <AnimatedCounter value={stats.totalPaid || 0} suffix=" €" />
            </p>
            <p className="text-xs text-indigo-600">Ce mois</p>
          </div>

          {/* Tickets Card */}
          <div
            className="rounded-2xl border border-gray-200 bg-gradient-to-br from-amber-50 to-amber-100 p-6 shadow-sm cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md"
            onClick={() => router.push("/service-clients")}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-2">
              Tickets en cours
            </p>
            <p className="text-3xl font-bold text-amber-900 mb-1">
              <AnimatedCounter value={openTickets} />
            </p>
            <p className="text-xs text-amber-600">Support actif</p>
          </div>

          {/* Completion Rate Card */}
          <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-2">
              Taux completion
            </p>
            <p className="text-3xl font-bold text-emerald-900 mb-1">
              <AnimatedCounter
                value={stats.paidCount + stats.pendingCount + stats.overdueCount > 0 ? (stats.paidCount / (stats.paidCount + stats.pendingCount + stats.overdueCount)) * 100 : 0}
                suffix="%"
              />
            </p>
            <p className="text-xs text-emerald-600">Croissance/mois</p>
          </div>
        </div>
      </div>

      {/* Line Chart - Revenue Evolution */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-900">
          Évolution de l'encaissement (6 derniers mois)
        </h3>
        <div style={{ height: "300px" }}>
          <Line
            data={{
              labels: stats.monthBuckets
                ? stats.monthBuckets.map((m) => m.label)
                : ["Jan", "Fev", "Mar"],
              datasets: [
                {
                  label: "Encaissement",
                  data: stats.monthBuckets ? stats.monthBuckets.map((m) => m.paid) : [],
                  borderColor: "#6366f1",
                  backgroundColor: "rgba(99, 102, 241, 0.1)",
                  borderWidth: 3,
                  tension: 0.4,
                  fill: true,
                  pointBackgroundColor: "#6366f1",
                  pointBorderColor: "#fff",
                  pointBorderWidth: 2,
                  pointRadius: 5,
                  pointHoverRadius: 7,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "bottom" as const,
                  labels: { font: { size: 12 }, padding: 15 },
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  grid: { color: "rgba(0, 0, 0, 0.05)" },
                },
                x: { grid: { display: false } },
              },
            }}
          />
        </div>
      </div>
        </>
      )}
    </div>
  );
}
