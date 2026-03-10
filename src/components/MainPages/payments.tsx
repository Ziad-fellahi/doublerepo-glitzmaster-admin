"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import YearSelector from "../YearSelector";
import { Download, Search, TrendingUp, Clock, AlertCircle, FileText, Info, Phone, Mail, Check, Building2, X, Bell, Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import Cookies from 'js-cookie';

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
}

// Interface pour les informations du propriétaire
interface OwnerInfo {
  _id: string;
  prenom: string;
  nom: string;
  tel: string;
  ownedSchools: string[]; // Array d'IDs d'écoles
}

// Interface pour le résumé des paiements par école
interface SchoolPaymentSummary {
  schoolId: string;
  schoolName: string;
  ownerId: OwnerInfo | null;
  totalPaidLifetime: number;
  currentMonthAmount: number;
  lastPaymentStatus: "pending" | "paid" | "overdue" | "cancelled";
  lastPaymentDate: string | null;
  lastDueDate: string | null;
  pendingCount: number;
  paidCount: number;
  overdueCount: number;
  cancelledCount: number;
}

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [isLoading, setIsLoading] = useState(true);
  const [schools, setSchools] = useState<SchoolPaymentSummary[]>([]);
  const [rawPayments, setRawPayments] = useState<RawPayment[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOwnerInfo, setShowOwnerInfo] = useState<string | null>(null);
  
  // États pour la vue détails école (modal)
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
  const [schoolPayments, setSchoolPayments] = useState<RawPayment[]>([]);
  const [loadingSchoolDetails, setLoadingSchoolDetails] = useState(false);

  // Fonction pour récupérer le token proprement depuis les cookies
  const getCleanToken = () => {
    const token = Cookies.get('token');
    return token ? token.trim() : '';
  };

  const normalizeStatus = (status: string | undefined): "pending" | "paid" | "overdue" | "cancelled" => {
    const value = (status || "").trim().toLowerCase();
    if (value === "paid" || value === "payé" || value === "paye") return "paid";
    if (value === "overdue" || value === "en_retard" || value === "en retard" || value === "late") return "overdue";
    if (value === "cancelled" || value === "canceled" || value === "annulé" || value === "annule") return "cancelled";
    if (value === "pending" || value === "en attente" || value === "en_attente") return "pending";
    return "pending";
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
      console.warn("Accès refusé : Vous devez être SUPER_ADMIN pour accéder à cette page");
      // Redirection immédiate
      Cookies.remove('token');
      Cookies.remove('refresh_token');
      window.location.href = "/login";
      return;
    }
  }, []);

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

      const response = await fetch(`${API_BASE_URL}/api/payments?year=${selectedYear}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cleanToken}`,
        },
      });

      // Intercepteur 401 : Session expirée - Redirection immédiate
      if (response.status === 401) {
        Cookies.remove('token');
        Cookies.remove('refresh_token');
        localStorage.clear(); // ✅ Vide complètement le localStorage au logout
        localStorage.removeItem('user_nom');
        window.location.href = "/login";
        return new Promise(() => {}); // Stoppe l'exécution
      }

      if (!response.ok) {
        setError(`Erreur serveur ${response.status}`);
        setRawPayments([]);
        setSchools([]);
        return;
      }

      const result = await response.json();
      const rawPayments: RawPayment[] = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
        ? result.data
        : [];

      const groups = new Map<string, SchoolPaymentSummary>();
      const now = new Date();

      rawPayments.forEach((payment) => {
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
        const paidDate = payment.paidDate || null;
        const dueDate = payment.dueDate || payment.createdAt || null;
        const referenceDate = dueDate ? new Date(dueDate) : null;
        const isCurrentMonth =
          referenceDate &&
          referenceDate.getMonth() === now.getMonth() &&
          referenceDate.getFullYear() === now.getFullYear();

        if (!groups.has(schoolId)) {
          groups.set(schoolId, {
            schoolId,
            schoolName,
            ownerId: ownerInfo, // Utiliser les infos extraites
            totalPaidLifetime: 0,
            currentMonthAmount: 0,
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
        if (status === "paid") {
          summary.totalPaidLifetime += amount;
        }

        if (isCurrentMonth) {
          summary.currentMonthAmount += amount;
        }

        if (status === "paid") summary.paidCount += 1;
        if (status === "pending") summary.pendingCount += 1;
        if (status === "overdue") summary.overdueCount += 1;
        if (status === "cancelled") summary.cancelledCount += 1;

        const currentTimestamp = summary.lastDueDate ? new Date(summary.lastDueDate).getTime() : 0;
        const nextTimestamp = dueDate ? new Date(dueDate).getTime() : 0;
        if (nextTimestamp >= currentTimestamp) {
          summary.lastPaymentStatus = status;
          summary.lastPaymentDate = paidDate;
          summary.lastDueDate = dueDate;
        }
      });

      setRawPayments(rawPayments);
      setSchools(Array.from(groups.values()));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Erreur lors du chargement";
      if (errorMsg.includes("Failed to fetch")) {
        setError("Backend indisponible. Vérifiez que le serveur est démarré et que NEXT_PUBLIC_API_URL est correctement configurée.");
      } else {
        setError("Impossible de charger les paiements.");
      }
      setRawPayments([]);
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
      const response = await fetch(`${API_BASE_URL}/api/payments?schoolId=${schoolId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des détails');
      }

      const data = await response.json();
      console.log(`📚 Détails école ${schoolId}:`, data);
      setSchoolPayments(data);
    } catch (error) {
      console.error('Erreur chargement détails école:', error);
      setError('Impossible de charger les détails de l\'école');
    } finally {
      setLoadingSchoolDetails(false);
    }
  };

  // Fonction pour marquer un paiement comme payé
  const handleMarkAsPaid = async (paymentId: string) => {
    const token = getCleanToken();

    if (!token) {
      setError("Non autorisé. Veuillez vous connecter.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/pay`, {
        method: "PATCH",
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors du marquage comme payé');
      }

      const updatedPayment = await response.json();
      
      // Mise à jour locale des paiements de l'école
      setSchoolPayments((prev) =>
        prev.map((p) => (p._id === paymentId ? updatedPayment : p))
      );

      // Refresh la liste des écoles pour mettre à jour les totaux
      await fetchSchoolsSummary();
      
      console.log("✅ Paiement marqué comme payé:", updatedPayment);
    } catch (error) {
      console.error('Erreur marquage paiement:', error);
      setError('Impossible de marquer comme payé');
    }
  };

  const handleUpdatePaymentStatus = async (
    paymentId: string,
    newStatus: "paid" | "pending" | "overdue" | "cancelled"
  ) => {
    const token = getCleanToken();

    if (!token) {
      setError("Non autorisé. Veuillez vous connecter.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/status`, {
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
    } catch (error) {
      console.error("Erreur changement statut:", error);
      setError("Impossible de modifier le statut du paiement");
    }
  };

  // Fonction pour relancer un paiement
  const handleRemind = async (paymentId: string) => {
    const token = getCleanToken();

    if (!token) {
      setError("Non autorisé. Veuillez vous connecter.");
      return;
    }

    try {
      // Note: En production, ceci devrait envoyer une notification/email
      // Pour l'instant, on log juste l'action
      console.log("🔔 Relance envoyée pour le paiement:", paymentId);
      
      // Optionnel: Mettre à jour le statut si nécessaire
      // (par exemple, passer de 'pending' à 'overdue' si la date est dépassée)
      
      // Feedback visuel pour l'utilisateur
      // Note: Vous pourriez intégrer une bibliothèque de toast/notification ici
      alert("Relance envoyée avec succès !");
      
    } catch (error) {
      console.error('Erreur relance paiement:', error);
      setError('Impossible d\'envoyer la relance');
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

  const stats = {
    totalPaid: rawPayments
      .filter(p => {
        const status = normalizeStatus(p.status);
        return status === "paid";
      })
      .reduce((sum, p) => {
        const amount = Number(p.amount) || 0;
        return sum + amount;
      }, 0),
    totalPending: rawPayments
      .filter(p => {
        const status = normalizeStatus(p.status);
        return status === "pending";
      })
      .reduce((sum, p) => {
        const amount = Number(p.amount) || 0;
        return sum + amount;
      }, 0),
    overdueCount: rawPayments.filter(p => normalizeStatus(p.status) === "overdue").length
  };

  // Debug: Log pour vérifier les données
  useEffect(() => {
    if (rawPayments.length > 0) {
      const paidPayments = rawPayments.filter(p => normalizeStatus(p.status) === "paid");
      const totalPaid = paidPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      console.log("📊 Paiements chargés:", rawPayments.length);
      console.log("💰 Paiements payés:", paidPayments.length);
      console.log("💰 Total payé calculé:", totalPaid);
      console.log("🔍 Exemple de paiement:", rawPayments[0]);
    }
  }, [rawPayments.length]);

  const statusLabels: Record<string, string> = {
    paid: "Payé",
    pending: "En attente",
    overdue: "En retard",
    cancelled: "Annulé",
  };

  const statusColors: Record<string, string> = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    overdue: "bg-red-100 text-red-800",
    cancelled: "bg-gray-100 text-gray-700",
  };

  // Fonction utilitaire pour obtenir les styles dynamiques du statut (lecture seule)
  const getStatusStyles = (status: string | undefined) => {
    if (!status) return "bg-gray-100 text-gray-800 border-gray-300";
    
    const normalizedStatus = status.toLowerCase();
    
    if (normalizedStatus === "paid" || normalizedStatus === "payé") {
      return "bg-green-100 text-green-800 border-green-300";
    } else if (normalizedStatus === "pending" || normalizedStatus === "en attente") {
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    } else if (normalizedStatus === "overdue" || normalizedStatus === "en retard") {
      return "bg-red-100 text-red-800 border-red-300";
    } else if (normalizedStatus === "cancelled" || normalizedStatus === "annulé" || normalizedStatus === "annule") {
      return "bg-gray-100 text-gray-700 border-gray-300";
    }
    
    return "bg-gray-100 text-gray-800 border-gray-300";
  };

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
    } else if (normalizedStatus === "cancelled" || normalizedStatus === "annulé" || normalizedStatus === "annule") {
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
      (selectedFilter === "overdue" && school.overdueCount > 0) ||
      (selectedFilter === "cancelled" && school.cancelledCount > 0);
    return matchesSearch && matchesFilter;
  });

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
            subtitle="Gérez vos paiements avec notre plateforme"
          />
          <div className="flex items-center gap-3 lg:ml-auto self-center lg:self-auto">
            <YearSelector 
              selectedYear={selectedYear} 
              onYearChange={setSelectedYear}
            />
            <Button icon={<Download size={16} />} variant="secondary" size="md">
              Exporter
            </Button>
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
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg text-blue-600 shadow-sm"><Building2 size={20}/></div>
            <div>
              <p className="text-xs text-blue-700 font-bold uppercase">Total Auto-écoles</p>
              <p className="text-xl font-black text-blue-900">
                {isLoading ? "..." : totalSchoolsCount || 0}
              </p>
            </div>
          </div>
          <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg text-green-600 shadow-sm"><TrendingUp size={20}/></div>
            <div>
              <p className="text-xs text-green-700 font-bold uppercase">Encaissé</p>
              <p className="text-xl font-black text-green-900">
                {isLoading ? "..." : `${Math.round(stats.totalPaid || 0)} €`}
              </p>
            </div>
          </div>
          <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg text-yellow-600 shadow-sm"><Clock size={20}/></div>
            <div>
              <p className="text-xs text-yellow-700 font-bold uppercase">En attente</p>
              <p className="text-xl font-black text-yellow-900">
                {isLoading ? "..." : `${Math.round(stats.totalPending || 0)} €`}
              </p>
            </div>
          </div>
          <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg text-red-600 shadow-sm"><AlertCircle size={20}/></div>
            <div>
              <p className="text-xs text-red-700 font-bold uppercase">En retard</p>
              <p className="text-xl font-black text-red-900">
                {isLoading ? "..." : stats.overdueCount || 0}
              </p>
            </div>
          </div>
        </div>

        {/* --- RECHERCHE ET FILTRES --- */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div className="flex gap-2">
            {["all", "paid", "pending", "overdue", "cancelled"].map((key) => (
              <Button
                key={key}
                size="sm"
                onClick={() => setSelectedFilter(key)}
                variant={selectedFilter === key ? "primary" : "secondary"}
              >
                {key === "all" ? "Tous" : statusLabels[key]}
              </Button>
            ))}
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
                          {showOwnerInfo === school.schoolId && school.ownerId && (
                            <>
                              {/* Overlay pour fermer au clic extérieur */}
                              <div 
                                className="fixed inset-0 z-40" 
                                onClick={() => setShowOwnerInfo(null)}
                              />
                              {/* Tooltip/Card */}
                              <div className="absolute left-0 top-8 z-50 w-72 bg-white rounded-lg shadow-2xl border border-gray-200 p-4 space-y-3">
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
                                    <span>Email: {(school.ownerId as any)?.email || 'N/A'}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-gray-700">
                                    <span className="text-xs font-medium">📚 Auto-Écoles possédées:</span>
                                    <span className="font-bold text-indigo-600">
                                      {school.ownerId.ownedSchools.length}
                                    </span>
                                  </div>
                                </div>
                                <a
                                  href={`tel:${school.ownerId.tel}`}
                                  className="block w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors"
                                >
                                  📞 Contacter
                                </a>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell className="font-medium">{school.currentMonthAmount} €</Table.Cell>
                  <Table.Cell className="font-black text-indigo-700 bg-indigo-50/30 italic">
                    {school.totalPaidLifetime} €
                  </Table.Cell>
                  <Table.Cell>
                    {getStatusBadge(school.lastPaymentStatus)}
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-col gap-1.5">
                      {school.paidCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-green-50 text-green-700 border border-green-200">
                          <Check size={12} />
                          Payés : {school.paidCount}
                        </span>
                      )}
                      {school.pendingCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock size={12} />
                          En attente : {school.pendingCount}
                        </span>
                      )}
                      {school.overdueCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-red-50 text-red-700 border border-red-200">
                          <AlertCircle size={12} />
                          En retard : {school.overdueCount}
                        </span>
                      )}
                      {school.cancelledCount > 0 && (
                        <span className="inline-flex items-center w-fit gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full bg-gray-100 text-gray-700 border border-gray-300">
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
                            {paymentsByYear[year].map(payment => (
                              <div 
                                key={payment._id} 
                                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                      {getStatusBadge(payment.status)}
                                      <span className="text-sm text-gray-600">
                                        Échéance: {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString('fr-FR') : 'N/A'}
                                      </span>
                                    </div>
                                    <p className="text-2xl font-bold text-gray-900">{payment.amount} €</p>
                                    {payment.paidDate && (
                                      <p className="text-xs text-green-600 mt-1">
                                        Payé le {new Date(payment.paidDate).toLocaleDateString('fr-FR')}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex gap-2">
                                    <select
                                      value={normalizeStatus(payment.status)}
                                      onChange={(e) =>
                                        handleUpdatePaymentStatus(
                                          payment._id,
                                          e.target.value as "paid" | "pending" | "overdue" | "cancelled"
                                        )
                                      }
                                      className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                      <option value="paid">Payé</option>
                                      <option value="pending">En attente</option>
                                      <option value="overdue">En retard</option>
                                      <option value="cancelled">Annulé</option>
                                    </select>
                                    {normalizeStatus(payment.status) === 'pending' && (
                                      <>
                                        <Button
                                          size="sm"
                                          variant="primary"
                                          onClick={() => handleMarkAsPaid(payment._id)}
                                          className="bg-green-600 hover:bg-green-700"
                                        >
                                          <Check size={14} className="mr-1" />
                                          Marquer payé
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="secondary"
                                          onClick={() => handleRemind(payment._id)}
                                        >
                                          <Bell size={14} className="mr-1" />
                                          Relancer
                                        </Button>
                                      </>
                                    )}
                                    {normalizeStatus(payment.status) === 'overdue' && (
                                      <>
                                        <Button
                                          size="sm"
                                          variant="primary"
                                          onClick={() => handleMarkAsPaid(payment._id)}
                                          className="bg-green-600 hover:bg-green-700"
                                        >
                                          <Check size={14} className="mr-1" />
                                          Marquer payé
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="danger"
                                          onClick={() => handleRemind(payment._id)}
                                        >
                                          <AlertCircle size={14} className="mr-1" />
                                          Relancer
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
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