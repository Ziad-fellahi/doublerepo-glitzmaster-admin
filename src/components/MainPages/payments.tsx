"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import YearSelector from "../YearSelector";
import { Search, TrendingUp, Clock, AlertCircle, CheckCircle2, FileText, Info, Phone, Mail, Check, Building2, X, Calendar, ChevronDown, Pencil, Loader2 } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Cookies from 'js-cookie';
import { toast } from "sonner";

// Configuration de l'API avec fallback sécurisé
const getApiUrl = (): string => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    console.error('⚠️ NEXT_PUBLIC_API_URL non définie dans .env');
    return '';
  }
  // Nettoyage : supprimer les slashes en trop à la fin
  return apiUrl.replace(/\/+$/, '');
};

const API_BASE_URL = getApiUrl();

interface RawPayment {
  _id: string;
  amount: number;
  status?: string;
  paidDate?: string | null;
  dueDate?: string | null;
  createdAt?: string;
  schoolId?: string | {
    _id: string;
    name?: string;
    total_paid_lifetime?: number;
    ownerId?: OwnerInfo | string; // Le propriétaire peut être peuplé ou juste un ID
  };
  ownerId?: OwnerInfo | string; // Peut être directement sur le payment aussi
  lastPayment?: {
    _id?: string;
    amount?: number;
    status?: string;
    createdAt?: string;
  };
}

// Interface pour les informations du propriétaire
interface OwnerInfo {
  _id: string;
  prenom?: string;
  nom?: string;
  tel?: string;
  email?: string;
  ownedSchools?: string[]; // Array d'IDs d'écoles
}

// Interface pour le résumé des paiements par école
interface SchoolPaymentSummary {
  schoolId: string;
  schoolName: string;
  ownerId: OwnerInfo | null;
  totalPaidLifetime: number;
  currentAmount: number;
  lastPaymentStatus: "pending" | "paid" | "overdue" | "cancelled";
  lastPaymentDate: string | null;
  lastDueDate: string | null;
  pendingCount: number;
  paidCount: number;
  overdueCount: number;
  cancelledCount: number;
}

type PaymentFilter = "all" | "paid" | "pending" | "overdue";

const isPaymentFilter = (value: string): value is PaymentFilter => {
  return value === "all" || value === "paid" || value === "pending" || value === "overdue";
};

export default function PaymentsPage() {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<PaymentFilter>("all");
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [isLoading, setIsLoading] = useState(true);
  const [schools, setSchools] = useState<SchoolPaymentSummary[]>([]);
  const [rawPayments, setRawPayments] = useState<RawPayment[]>([]);
  const [allPayments, setAllPayments] = useState<RawPayment[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOwnerInfo, setShowOwnerInfo] = useState<string | null>(null);
  
  // États pour la vue détails école (modal)
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
  const [schoolPayments, setSchoolPayments] = useState<RawPayment[]>([]);
  const [loadingSchoolDetails, setLoadingSchoolDetails] = useState(false);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(null);

  // Fonction pour récupérer le token proprement depuis les cookies
  const getCleanToken = () => {
    const token = Cookies.get('token');
    return token ? token.trim() : '';
  };

  const normalizeStatus = (status: string | undefined): "pending" | "paid" | "overdue" | "cancelled" => {
    const value = (status || "").trim().toLowerCase();
    if (value === "paid" || value === "payé" || value === "paye") return "paid";
    if (value === "overdue" || value === "en_retard" || value === "en retard" || value === "late") return "overdue";
    if (value === "cancelled" || value === "canceled" || value === "annulé" || value === "annule" || value === "rejected" || value === "refuse" || value === "refusé") return "cancelled";
    if (value === "pending" || value === "en attente" || value === "en_attente") return "pending";
    return "pending";
  };

  // Statut visuel basé sur la date d'échéance, indépendamment du champ DB
  const getVisualStatus = (payment: RawPayment): "paid" | "pending" | "overdue" => {
    if (normalizeStatus(payment.status) === "paid") return "paid";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(payment.dueDate ?? payment.createdAt ?? Date.now());
    deadline.setHours(0, 0, 0, 0);
    return deadline > today ? "pending" : "overdue";
  };

  // Version pour les résumés d'école (utilise lastPaymentStatus + lastDueDate)
  const getVisualStatusFromDueDate = (
    status: string,
    dueDate: string | null,
  ): "paid" | "pending" | "overdue" => {
    if (normalizeStatus(status) === "paid") return "paid";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(dueDate ?? Date.now());
    deadline.setHours(0, 0, 0, 0);
    return deadline > today ? "pending" : "overdue";
  };

  const getEditableStatusClass = (status: "pending" | "paid" | "overdue") => {
    if (status === "paid") {
      return "bg-green-50 text-green-700";
    }
    if (status === "pending") {
      return "bg-orange-50 text-orange-700";
    }
    if (status === "overdue") {
      return "bg-red-50 text-red-700";
    }
    return "bg-white text-slate-600";
  };

  const showStatusToast = (status: "paid" | "pending" | "overdue") => {
    if (status === "paid") {
      toast.custom(() => (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 shadow-sm">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <span className="text-sm font-medium">Le paiement a bien été validé</span>
        </div>
      ));
      return;
    }

    if (status === "pending") {
      toast.custom(() => (
        <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 shadow-sm">
          <Clock size={20} className="text-amber-600" />
          <span className="text-sm font-medium">Statut mis à jour : En attente</span>
        </div>
      ));
      return;
    }

    toast.custom(() => (
      <div className="flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800 shadow-sm">
        <AlertCircle size={20} className="text-rose-600" />
        <span className="text-sm font-medium">Statut mis à jour : En retard</span>
      </div>
    ));
  };

  // Fonction pour décoder le JWT et extraire le rôle
  const getUserRoleFromToken = () => {
    try {
      const token = getCleanToken();
      if (!token) {
        return null;
      }

      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const payload = parts[1];
      const decodedPayload = JSON.parse(atob(payload));
      return decodedPayload.role || null;
    } catch (error) {
      console.error("Erreur lors du décodage du token:", error);
      return null;
    }
  };

  // Protection de route : Vérifier le rôle au chargement
  useEffect(() => {
    const role = getUserRoleFromToken();
    setUserRole(role);

    // Redirection vers login si pas SUPER_ADMIN
    if (role !== "SUPER_ADMIN") {
      // Redirection immédiate
      Cookies.remove('token');
      Cookies.remove('refresh_token');
      window.location.href = "/login";
      return;
    }
  }, []);

  useEffect(() => {
    const filterFromUrl = (searchParams.get("filter") || "").toLowerCase();

    if (isPaymentFilter(filterFromUrl)) {
      setSelectedFilter(filterFromUrl);
      return;
    }

    if (!filterFromUrl) {
      setSelectedFilter("all");
    }
  }, [searchParams]);

  // Fetch des paiements puis agrégation côté frontend par école
  const fetchSchoolsSummary = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Garde : Vérifier que l'URL API est configurée
      if (!API_BASE_URL) {
        setError("Configuration API manquante. Veuillez définir NEXT_PUBLIC_API_URL dans .env");
        setIsLoading(false);
        return;
      }

      const cleanToken = getCleanToken();

      if (!cleanToken) {
        // Pas de token : redirection immédiate vers login
        Cookies.remove('token');
        Cookies.remove('refresh_token');
        window.location.href = "/login";
        return;
      }

      const [responseByYear, responseGlobal] = await Promise.all([
        fetch(`${API_BASE_URL}/payments?year=${selectedYear}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${cleanToken}`,
          },
        }),
        fetch(`${API_BASE_URL}/payments`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${cleanToken}`,
          },
        }),
      ]);

      // Intercepteur 401 : Session expirée - Redirection immédiate
      if (responseByYear.status === 401 || responseGlobal.status === 401) {
        Cookies.remove('token');
        Cookies.remove('refresh_token');
        localStorage.clear(); // ✅ Vide complètement le localStorage au logout
        localStorage.removeItem('user_nom');
        window.location.href = "/login";
        return new Promise(() => {}); // Stoppe l'exécution
      }

      if (!responseByYear.ok || !responseGlobal.ok) {
        const status = responseByYear.ok ? responseGlobal.status : responseByYear.status;
        setError(`Erreur serveur ${status}`);
        setRawPayments([]);
        setAllPayments([]);
        setSchools([]);
        return;
      }

      const resultByYear = await responseByYear.json();
      const resultGlobal = await responseGlobal.json();

      const yearPayments: RawPayment[] = Array.isArray(resultByYear)
        ? resultByYear
        : Array.isArray(resultByYear?.data)
        ? resultByYear.data
        : [];

      const globalPayments: RawPayment[] = Array.isArray(resultGlobal)
        ? resultGlobal
        : Array.isArray(resultGlobal?.data)
        ? resultGlobal.data
        : [];

      const groups = new Map<string, SchoolPaymentSummary>();
      yearPayments.forEach((payment) => {
        const schoolRef = payment.schoolId;
        const schoolId = typeof schoolRef === "string" ? schoolRef : schoolRef?._id;

        if (!schoolId) {
          return;
        }

        const schoolName =
          typeof schoolRef === "object" && schoolRef?.name
            ? schoolRef.name
            : schoolId;
        
        // Extraire les infos du propriétaire si disponibles
        let ownerInfo: OwnerInfo | null = null;
        if (typeof schoolRef === "object" && schoolRef?.ownerId) {
          if (typeof schoolRef.ownerId === "object") {
            ownerInfo = schoolRef.ownerId;
          }
        } else if (payment.ownerId && typeof payment.ownerId === "object") {
          ownerInfo = payment.ownerId;
        }

        const amount = Number(payment.amount || 0);
        const status = normalizeStatus(payment.status);
        const visualStatus = getVisualStatus(payment);
        const paidDate = payment.paidDate || null;
        const dueDate = payment.dueDate || payment.createdAt || null;
        const lastPaymentAmount = Number(payment.lastPayment?.amount || 0);

        if (!groups.has(schoolId)) {
          groups.set(schoolId, {
            schoolId,
            schoolName,
            ownerId: ownerInfo, // Utiliser les infos extraites
            totalPaidLifetime: 0,
            currentAmount: lastPaymentAmount,
            lastPaymentStatus: "pending",
            lastPaymentDate: null,
            lastDueDate: null,
            pendingCount: 0,
            paidCount: 0,
            overdueCount: 0,
            cancelledCount: 0,
          });
        }

        const summary = groups.get(schoolId)!;

        // Toujours calculer le total à partir des paiements "paid"
        if (visualStatus === "paid") {
          summary.totalPaidLifetime += amount;
        }

        summary.currentAmount = lastPaymentAmount;

        if (visualStatus === "paid") summary.paidCount += 1;
        if (visualStatus === "pending") summary.pendingCount += 1;
        if (visualStatus === "overdue") summary.overdueCount += 1;
        if (status === "cancelled") summary.cancelledCount += 1;

        const currentTimestamp = summary.lastDueDate ? new Date(summary.lastDueDate).getTime() : 0;
        const nextTimestamp = dueDate ? new Date(dueDate).getTime() : 0;
        if (nextTimestamp >= currentTimestamp) {
          summary.lastPaymentStatus = visualStatus;
          summary.lastPaymentDate = paidDate;
          summary.lastDueDate = dueDate;
        }
      });

      setRawPayments(yearPayments);
      setAllPayments(globalPayments);
      setSchools(Array.from(groups.values()));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Erreur lors du chargement";
      if (errorMsg.includes("Failed to fetch")) {
        setError("Backend indisponible. Vérifiez que le serveur est démarré et que NEXT_PUBLIC_API_URL est correctement configurée.");
      } else {
        setError("Impossible de charger les paiements.");
      }
      setRawPayments([]);
      setAllPayments([]);
      setSchools([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour afficher les détails d'une école (tous les paiements, groupés par année)
  const handleViewSchoolDetails = async (schoolId: string) => {
    setSelectedSchoolId(schoolId);
    setLoadingSchoolDetails(true);
    
    try {
      const token = getCleanToken();
      // Fetch TOUS les paiements de l'école (sans filtre année)
      const response = await fetch(`${API_BASE_URL}/payments?schoolId=${schoolId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des détails');
      }

      const data = await response.json();
      setSchoolPayments(data);
    } catch (error) {
      setError('Impossible de charger les détails de l\'école');
    } finally {
      setLoadingSchoolDetails(false);
    }
  };

  const handleUpdatePaymentStatus = async (
    paymentId: string,
    newStatus: "paid" | "pending" | "overdue",
    dueDate?: string | null,
  ) => {
    const today = new Date();
    const deadline = new Date(dueDate ?? Date.now());

    // Exception : PAID reste toujours autorise, quelle que soit la date.
    if (newStatus !== "paid") {
      if (newStatus === "overdue" && deadline > today) {
        toast.error("Impossible : La date d'échéance n'est pas encore dépassée.");
        setEditingPaymentId(null);
        return;
      }

      if (newStatus === "pending" && deadline < today) {
        toast.error(
          "Impossible : Ce paiement est déjà considéré en retard car l'échéance est dépassée.",
        );
        setEditingPaymentId(null);
        return;
      }
    }

    const token = getCleanToken();

    if (!token) {
      setError("Non autorisé. Veuillez vous connecter.");
      return;
    }

    try {
      setUpdatingPaymentId(paymentId);
      const response = await fetch(`${API_BASE_URL}/payments/${paymentId}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la mise à jour du statut");
      }

      const updatedPayment = await response.json();

      setSchoolPayments((prev) =>
        prev.map((p) => (p._id === paymentId ? updatedPayment : p))
      );

      await fetchSchoolsSummary();

      showStatusToast(newStatus);
    } catch (error) {
      setError("Impossible de modifier le statut du paiement");
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  useEffect(() => {
    fetchSchoolsSummary();
  }, [selectedYear]);

  // --- CALCULS DU DASHBOARD (basé sur les paiements bruts) ---
  const totalSchoolsCount = new Set(
    rawPayments
      .map(p => {
        const schoolId = typeof p.schoolId === 'string' ? p.schoolId : p.schoolId?._id;
        return schoolId;
      })
      .filter(Boolean)
  ).size;

  const stats = useMemo(() => {
    // Filtre par année de l'échéance du paiement
    const getPaymentYear = (p: RawPayment): number =>
      new Date(p.dueDate ?? p.createdAt ?? Date.now()).getFullYear();

    const paid = allPayments
      .filter((p) => getVisualStatus(p) === "paid" && getPaymentYear(p) === selectedYear)
      .reduce(
        (acc, p) => {
          acc.total += Number(p.amount) || 0;
          acc.count += 1;
          return acc;
        },
        { total: 0, count: 0 }
      );

    const pending = allPayments
      .filter((p) => getVisualStatus(p) === "pending" && getPaymentYear(p) === selectedYear)
      .reduce(
        (acc, p) => {
          acc.total += Number(p.amount) || 0;
          acc.count += 1;
          return acc;
        },
        { total: 0, count: 0 }
      );

    const overdue = allPayments
      .filter((p) => getVisualStatus(p) === "overdue" && getPaymentYear(p) === selectedYear)
      .reduce(
        (acc, p) => {
          acc.total += Number(p.amount) || 0;
          acc.count += 1;
          return acc;
        },
        { total: 0, count: 0 }
      );

    return { paid, pending, overdue };
  }, [allPayments, selectedYear]);

  // Badge de statut (non modifiable dans la vue principale)
  const getStatusBadge = (status: string | undefined) => {
    const labels: Record<string, string> = {
      paid: "Payé",
      pending: "En attente",
      overdue: "En retard",
      cancelled: "Annulé",
    };
    
    const normalizedStatus = status?.toLowerCase();
    
    if (normalizedStatus === "paid" || normalizedStatus === "payé") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-green-50 text-green-700 border border-green-200">
          <Check size={14} />
          Payé
        </span>
      );
    } else if (normalizedStatus === "pending" || normalizedStatus === "en attente") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-orange-50 text-orange-700 border border-orange-200">
          <Clock size={14} />
          En attente
        </span>
      );
    } else if (normalizedStatus === "cancelled" || normalizedStatus === "annulé" || normalizedStatus === "annule" || normalizedStatus === "rejected" || normalizedStatus === "refuse" || normalizedStatus === "refusé") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 border border-gray-300">
          <AlertCircle size={14} />
          Annulé
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-red-50 text-red-700 border border-red-200">
        <AlertCircle size={14} />
        {labels[status || ""] || status || "En retard"}
      </span>
    );
  };

  const filteredSchools = schools.filter((school) => {
    const matchesSearch = school.schoolName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      selectedFilter === "all" ||
      (selectedFilter === "paid" && school.paidCount > 0) ||
      (selectedFilter === "pending" && school.pendingCount > 0) ||
      (selectedFilter === "overdue" && school.overdueCount > 0);
    return matchesSearch && matchesFilter;
  });

  const getSummaryCardClass = (filter: PaymentFilter, baseClass: string, activeClass: string) => {
    const isDefaultTotalActive = selectedFilter === "all" && filter === "all";
    const isExplicitFilterActive = selectedFilter !== "all" && selectedFilter === filter;
    const isActive = isDefaultTotalActive || isExplicitFilterActive;

    if (isActive) {
      return `${baseClass} ${activeClass} scale-105 border-2 shadow-inner`;
    }

    if (selectedFilter === "all") {
      return filter === "all"
        ? `${baseClass} hover:-translate-y-1 hover:shadow-lg`
        : `${baseClass} opacity-60 grayscale-[0.5] hover:-translate-y-1 hover:shadow-lg`;
    }

    return `${baseClass} opacity-50 grayscale-[0.5] hover:-translate-y-1 hover:shadow-lg`;
  };

  // Protection de rendu : Ne rien afficher si pas SUPER_ADMIN
  if (userRole === null || userRole !== "SUPER_ADMIN") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500 font-medium">Vérification des permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-lg p-4 lg:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <TitleHeader
            title="Liste des paiements"
            subtitle="Consultez l'historique des paiements et mettez a jour les statuts"
          />
          <div className="flex items-center gap-3 lg:ml-auto self-center lg:self-auto">
            <YearSelector 
              selectedYear={selectedYear} 
              onYearChange={setSelectedYear}
            />
          </div>
        </div>

        {/* --- MESSAGE D'ERREUR --- */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-900">Erreur</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* --- INFOS DU DASHBOARD (CARTES) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => setSelectedFilter("all")}
            className={getSummaryCardClass(
              "all",
              "p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-blue-500 shadow-[0_0_15px_-3px_rgba(59,130,246,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-blue-600 shadow-sm"><Building2 size={20}/></div>
            <div>
              <p className="text-xs text-blue-700 font-bold uppercase">Total Auto-écoles</p>
              <p className="text-xl font-black text-blue-900">
                {isLoading ? "..." : totalSchoolsCount || 0}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("paid")}
            className={getSummaryCardClass(
              "paid",
              "p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-green-500 shadow-[0_0_15px_-3px_rgba(34,197,94,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-green-600 shadow-sm"><TrendingUp size={20}/></div>
            <div>
              <p className="text-xs text-green-700 font-bold uppercase">Encaissé</p>
              <p className="text-xl font-black text-green-900 flex items-baseline gap-1.5">
                <span>{isLoading ? "..." : `${Math.round(stats.paid.total || 0)} €`}</span>
                <span className="text-sm font-medium opacity-70">({isLoading ? "..." : stats.paid.count})</span>
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("pending")}
            className={getSummaryCardClass(
              "pending",
              "p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-yellow-500 shadow-[0_0_15px_-3px_rgba(245,158,11,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-yellow-600 shadow-sm"><Clock size={20}/></div>
            <div>
              <p className="text-xs text-yellow-700 font-bold uppercase">En attente</p>
              <p className="text-xl font-black text-yellow-900 flex items-baseline gap-1.5">
                <span>{isLoading ? "..." : `${Math.round(stats.pending.total || 0)} €`}</span>
                <span className="text-sm font-medium opacity-70">({isLoading ? "..." : stats.pending.count})</span>
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("overdue")}
            className={getSummaryCardClass(
              "overdue",
              "p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-red-500 shadow-[0_0_15px_-3px_rgba(239,68,68,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-red-600 shadow-sm"><AlertCircle size={20}/></div>
            <div>
              <p className="text-xs text-red-700 font-bold uppercase">En retard</p>
              <p className="text-xl font-black text-red-900 flex items-baseline gap-1.5">
                <span>{isLoading ? "..." : `${Math.round(stats.overdue.total || 0)} €`}</span>
                <span className="text-sm font-medium opacity-70">({isLoading ? "..." : stats.overdue.count})</span>
              </p>
            </div>
          </button>
        </div>

        {/* --- RECHERCHE --- */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une Auto-école..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* --- TABLEAU DES AUTO-ÉCOLES --- */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <p className="text-sm text-gray-500 font-medium">Chargement des auto-écoles...</p>
            </div>
          </div>
        ) : filteredSchools.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Aucune auto-école trouvée</p>
          </div>
        ) : (
          <Table>
            <Table.Head>
              <Table.HeadCell>Auto-École</Table.HeadCell>
              <Table.HeadCell>Montant Actuel</Table.HeadCell>
              <Table.HeadCell>Total Versé (LTV)</Table.HeadCell>
              <Table.HeadCell>Statut du dernier paiement</Table.HeadCell>
              <Table.HeadCell>Historique</Table.HeadCell>
              <Table.HeadCell>Actions</Table.HeadCell>
            </Table.Head>
            <Table.Body>
              {filteredSchools.map((school) => (
                <Table.Row key={school.schoolId}>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-gray-900">{school.schoolName}</span>
                        <span className="text-xs text-gray-500">
                          {school.ownerId 
                            ? `${school.ownerId.nom} ${school.ownerId.prenom}`
                            : "Propriétaire inconnu"
                          }
                        </span>
                      </div>
                      {school.ownerId && (
                        <div className="relative">
                          <button
                            onClick={() => setShowOwnerInfo(showOwnerInfo === school.schoolId ? null : school.schoolId)}
                            className="p-1 hover:bg-indigo-50 rounded-full transition-colors group"
                            title="Informations du propriétaire"
                          >
                            <Info size={16} className="text-indigo-500 group-hover:text-indigo-700" />
                          </button>
                          {showOwnerInfo === school.schoolId && (
                            <>
                              {/* Overlay pour fermer au clic extérieur */}
                              <div 
                                className="fixed inset-0 z-40" 
                                onClick={() => setShowOwnerInfo(null)}
                              />
                              {!school?.ownerId ? (
                                <div className="absolute left-0 top-8 z-50 w-auto min-w-fit max-w-[90vw] bg-white rounded-lg shadow-2xl border border-gray-200 py-4 px-8">
                                  Chargement des infos propriétaire...
                                </div>
                              ) : (
                              <div className="absolute left-0 top-8 z-50 w-auto min-w-fit max-w-[90vw] bg-white rounded-lg shadow-2xl border border-gray-200 py-4 px-8 space-y-3">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <p className="font-bold text-gray-900">
                                      {school.ownerId.prenom} {school.ownerId.nom}
                                    </p>
                                    <p className="text-xs text-gray-500">Propriétaire</p>
                                  </div>
                                  <button
                                    onClick={() => setShowOwnerInfo(null)}
                                    className="text-gray-400 hover:text-gray-600 transition"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center gap-2 text-gray-700">
                                    <Phone size={14} className="text-indigo-500" />
                                    <span>Tel: {school.ownerId.tel || 'N/A'}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-gray-700">
                                    <Mail size={14} className="text-indigo-500" />
                                    <span className="whitespace-nowrap">Email: {(school.ownerId as any)?.email || 'N/A'}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-gray-700">
                                    <span className="text-xs font-medium">📚 Auto-Écoles possédées:</span>
                                    <span className="font-bold text-indigo-600">
                                      {school?.ownerId?.ownedSchools?.length || 0}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {(school?.ownerId?.ownedSchools?.length || 0) === 0 ? "(Aucune)" : ""}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell className="font-medium">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(school.currentAmount || 0)}
                  </Table.Cell>
                  <Table.Cell className="font-black text-indigo-700 bg-indigo-50/30 italic">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(school.totalPaidLifetime || 0)}
                  </Table.Cell>
                  <Table.Cell>
                    {getStatusBadge(school.lastPaymentStatus)}
                  </Table.Cell>
                  <Table.Cell className="min-w-[150px] text-sm">
                    <div className="flex flex-col gap-1.5">
                      {school.paidCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-2 px-2.5 py-1 text-sm font-bold rounded-full bg-green-50 text-green-700 border border-green-200 whitespace-nowrap">
                          <Check size={12} />
                          Payés : {school.paidCount}
                        </span>
                      )}
                      {school.pendingCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-2 px-2.5 py-1 text-sm font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                          <Clock size={12} />
                          En attente : {school.pendingCount}
                        </span>
                      )}
                      {school.overdueCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-2 px-2.5 py-1 text-sm font-bold rounded-full bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
                          <AlertCircle size={12} />
                          En retard : {school.overdueCount}
                        </span>
                      )}
                      {school.cancelledCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-2 px-2.5 py-1 text-sm font-bold rounded-full bg-gray-100 text-gray-700 border border-gray-300 whitespace-nowrap">
                          <AlertCircle size={12} />
                          Annulés : {school.cancelledCount}
                        </span>
                      )}
                      
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex gap-2">
                      <Button 
                        icon={<FileText size={14} />} 
                        size="sm" 
                        variant="primary"
                        onClick={() => handleViewSchoolDetails(school.schoolId)}
                      >
                        Voir Détails
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
      </section>

      {/* Modal détails école - Tous les paiements groupés par année */}
      {selectedSchoolId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setSelectedSchoolId(null)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-violet-50 to-purple-50">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Historique des paiements</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {schools.find(s => s.schoolId === selectedSchoolId)?.schoolName || 'Auto-École'}
                </p>
              </div>
              <button 
                onClick={() => setSelectedSchoolId(null)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
              {loadingSchoolDetails ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
                </div>
              ) : schoolPayments.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FileText size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Aucun paiement trouvé pour cette école</p>
                </div>
              ) : (
                (() => {
                  // Grouper les paiements par année
                  const paymentsByYear = schoolPayments.reduce((acc, payment) => {
                    const dueDate = payment.dueDate;
                    if (!dueDate) return acc; // Ignorer les paiements sans date d'échéance
                    const year = new Date(dueDate).getFullYear();
                    if (!acc[year]) acc[year] = [];
                    acc[year].push(payment);
                    return acc;
                  }, {} as Record<number, RawPayment[]>);

                  // Trier les années en ordre décroissant
                  const sortedYears = Object.keys(paymentsByYear).map(Number).sort((a, b) => b - a);

                  return (
                    <div className="space-y-6">
                      {sortedYears.map(year => (
                        <div key={year} className="space-y-3">
                          <div className="bg-violet-100 text-violet-800 px-4 py-2 rounded-lg font-bold text-lg flex items-center gap-2">
                            <Calendar size={20} />
                            Année {year}
                            <span className="ml-auto text-sm font-normal">
                              {paymentsByYear[year].length} paiement{paymentsByYear[year].length > 1 ? 's' : ''}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {paymentsByYear[year].map((payment) => {
                              const visualStatus = getVisualStatus(payment);
                              const currentStatus = normalizeStatus(payment.status);
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);
                              const deadline = new Date(payment.dueDate ?? payment.createdAt ?? Date.now());
                              deadline.setHours(0, 0, 0, 0);
                              const isFutureDeadline = deadline > today;
                              const isPastDeadline = deadline < today;

                              const selectValue: "paid" | "pending" | "overdue" =
                                currentStatus === "paid"
                                  ? "paid"
                                  : isFutureDeadline
                                    ? "pending"
                                    : "overdue";

                              return (
                              <div
                                key={payment._id}
                                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
                              >
                                <div className="flex justify-between items-center gap-3">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                      {getStatusBadge(visualStatus)}
                                      <span className="text-sm text-gray-600">
                                        Échéance: {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString('fr-FR') : 'N/A'}
                                      </span>
                                    </div>
                                    <p className="text-2xl font-bold text-gray-900">{payment.amount} €</p>
                                    {visualStatus === "paid" ? (
                                      <p className="text-xs text-green-600 mt-1">
                                        Payé le : {payment.paidDate ? new Date(payment.paidDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                      </p>
                                    ) : visualStatus === "overdue" ? (
                                      <p className="text-xs text-red-500 mt-1">
                                        Dû depuis le : {payment.dueDate ? new Date(payment.dueDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                      </p>
                                    ) : (
                                      <p className="text-xs text-orange-500 mt-1">
                                        Attendu le : {payment.dueDate ? new Date(payment.dueDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-2">
                                    {updatingPaymentId === payment._id ? (
                                      <div className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-500 text-sm font-medium rounded-lg shadow-sm px-3 py-2">
                                        <Loader2 size={14} className="animate-spin" />
                                        Mise a jour...
                                      </div>
                                    ) : editingPaymentId === payment._id ? (
                                      <div className="relative">
                                        <select
                                          value={selectValue}
                                          onChange={(e) => {
                                            handleUpdatePaymentStatus(
                                              payment._id,
                                              e.target.value as "paid" | "pending" | "overdue",
                                              payment.dueDate ?? payment.createdAt ?? null,
                                            );
                                            setEditingPaymentId(null);
                                          }}
                                          onBlur={() => setEditingPaymentId(null)}
                                          onFocus={(e) => {
                                            const element = e.currentTarget as HTMLSelectElement & { showPicker?: () => void };
                                            element.showPicker?.();
                                          }}
                                          className={`appearance-none border border-blue-400 ring-2 ring-blue-100 text-sm font-medium rounded-lg shadow-sm pl-3 pr-9 py-2 outline-none animate-in fade-in zoom-in-95 duration-200 ${getEditableStatusClass(selectValue)}`}
                                          autoFocus
                                        >
                                          {!isPastDeadline ? (
                                            <option value="pending" className="bg-orange-50 text-orange-700">En attente</option>
                                          ) : null}
                                          <option value="paid" className="bg-green-50 text-green-700">Validé</option>
                                          {!isFutureDeadline ? (
                                            <option value="overdue" className="bg-red-50 text-red-700">En retard</option>
                                          ) : null}
                                        </select>
                                        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setEditingPaymentId(payment._id)}
                                        className="inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-lg shadow-sm hover:bg-slate-50 hover:shadow-md px-3 py-2 transition-all"
                                      >
                                        <Pencil size={14} />
                                        Modifier
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )})}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}