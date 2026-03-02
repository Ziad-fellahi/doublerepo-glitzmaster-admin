"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import { Download, Search, TrendingUp, Clock, AlertCircle, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie';

// Interface pour le résumé des paiements par école
interface SchoolPaymentSummary {
  schoolId: string;
  schoolName: string;
  totalPaidLifetime: number;
  currentMonthAmount: number;
  lastPaymentStatus: "pending" | "paid" | "overdue";
  lastPaymentDate: string | null;
  lastDueDate: string | null;
  pendingCount: number;
  paidCount: number;
  overdueCount: number;
}

export default function PaymentsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [schools, setSchools] = useState<SchoolPaymentSummary[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [useMockData, setUseMockData] = useState(false);

  // Fonction pour récupérer le token proprement
  const getCleanToken = () => {
    const rawToken = Cookies.get('token');
    let cleanToken = "";

    if (rawToken) {
      try {
        const tokenArray = JSON.parse(rawToken);
        cleanToken = Array.isArray(tokenArray) ? tokenArray.join('.') : rawToken;
      } catch (e) {
        cleanToken = rawToken;
      }
    }
    return cleanToken;
  };

  // Fonction pour décoder le JWT et extraire le rôle
  const getUserRoleFromToken = () => {
    try {
      const token = getCleanToken();
      if (!token) return null;

      // Décoder la partie payload du JWT (partie centrale entre les deux points)
      const payload = token.split('.')[1];
      if (!payload) return null;

      // Décoder base64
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
      // Redirection vers la page de login pour authentification
      router.push("/login");
      return;
    }
  }, [router]);

  // Données mock pour le développement (en attendant l'API backend)
  const getMockData = (): SchoolPaymentSummary[] => [
    {
      schoolId: "1",
      schoolName: "Auto-École Permis Plus",
      totalPaidLifetime: 15600,
      currentMonthAmount: 1200,
      lastPaymentStatus: "paid",
      lastPaymentDate: "2026-02-15",
      lastDueDate: "2026-02-10",
      pendingCount: 0,
      paidCount: 12,
      overdueCount: 0,
    },
    {
      schoolId: "2",
      schoolName: "Conduite Rapide Paris",
      totalPaidLifetime: 8400,
      currentMonthAmount: 800,
      lastPaymentStatus: "pending",
      lastPaymentDate: null,
      lastDueDate: "2026-03-05",
      pendingCount: 1,
      paidCount: 7,
      overdueCount: 0,
    },
    {
      schoolId: "3",
      schoolName: "École de Conduite Lyon",
      totalPaidLifetime: 3200,
      currentMonthAmount: 600,
      lastPaymentStatus: "overdue",
      lastPaymentDate: null,
      lastDueDate: "2026-02-01",
      pendingCount: 0,
      paidCount: 4,
      overdueCount: 2,
    },
  ];

  // Fetch des données groupées par école
  const fetchSchoolsSummary = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const cleanToken = getCleanToken();

      if (!cleanToken) {
        setError("Token d'authentification non trouvé. Veuillez vous reconnecter.");
        setTimeout(() => router.push("/login"), 2000);
        return;
      }

      const response = await fetch("http://localhost:4000/api/payments/summary-by-school", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cleanToken}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        setError("Session expirée ou accès non autorisé. Redirection...");
        setTimeout(() => router.push("/login"), 2000);
        return;
      }

      if (response.status === 404) {
        console.warn("⚠️ Route API non trouvée - Utilisation de données mock");
        setError("⚠️ API backend non disponible. Données simulées affichées.");
        setUseMockData(true);
        setSchools(getMockData());
        return;
      }

      if (!response.ok) {
        throw new Error(`Erreur serveur: ${response.status}`);
      }

      const data = await response.json();
      
      // Validation des données
      if (!Array.isArray(data)) {
        throw new Error("Format de données invalide reçu de l'API");
      }

      setSchools(data);
      setUseMockData(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erreur inconnue";
      console.error("Erreur lors du chargement:", error);
      setError(`Erreur de chargement: ${errorMessage}`);
      
      // Fallback sur données mock en cas d'erreur réseau
      setUseMockData(true);
      setSchools(getMockData());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchoolsSummary();
  }, []);

  // Navigation vers la page de l'historique des paiements d'une école
  const handleViewSchoolDetails = (schoolId: string) => {
    router.push(`/payment-history/${schoolId}`);
  };

  // --- CALCULS DU DASHBOARD (basé sur les écoles) ---
  const stats = {
    totalPaid: schools.filter(s => s.lastPaymentStatus === "paid").reduce((sum, s) => sum + s.currentMonthAmount, 0),
    totalPending: schools.filter(s => s.lastPaymentStatus === "pending").reduce((sum, s) => sum + s.currentMonthAmount, 0),
    overdueCount: schools.filter(s => s.lastPaymentStatus === "overdue").length
  };

  const statusLabels: Record<string, string> = {
    paid: "Payé",
    pending: "En attente",
    overdue: "En retard",
  };

  const statusColors: Record<string, string> = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    overdue: "bg-red-100 text-red-800",
  };

  // Fonction utilitaire pour obtenir les styles dynamiques du statut (lecture seule)
  const getStatusStyles = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    
    if (normalizedStatus === "paid" || normalizedStatus === "payé") {
      return "bg-green-100 text-green-800 border-green-300";
    } else if (normalizedStatus === "pending" || normalizedStatus === "en attente") {
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    } else if (normalizedStatus === "overdue" || normalizedStatus === "en retard") {
      return "bg-red-100 text-red-800 border-red-300";
    }
    
    return "bg-gray-100 text-gray-800 border-gray-300";
  };

  // Badge de statut (non modifiable dans la vue principale)
  const getStatusBadge = (status: string) => {
    const styles = getStatusStyles(status);
    const labels: Record<string, string> = {
      paid: "Payé",
      pending: "En attente",
      overdue: "En retard",
    };
    
    return (
      <span className={`px-3 py-1.5 text-xs font-bold uppercase rounded-lg border-2 ${styles}`}>
        {labels[status] || status}
      </span>
    );
  };

  const filteredSchools = schools.filter((school) => {
    const matchesSearch = school.schoolName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      selectedFilter === "all" || school.lastPaymentStatus === selectedFilter;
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
          <Button icon={<Download size={16} />} variant="secondary" size="md">
            Exporter
          </Button>
        </div>

        {/* Message d'erreur/avertissement */}
        {error && (
          <div className={`border rounded-lg p-4 flex items-start gap-3 ${
            useMockData 
              ? 'bg-yellow-50 border-yellow-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
              useMockData 
                ? 'bg-yellow-500 text-white' 
                : 'bg-red-500 text-white'
            }`}>
              {useMockData ? '⚠' : '!'}
            </div>
            <div className="flex-1">
              <p className={`text-sm font-medium ${
                useMockData ? 'text-yellow-800' : 'text-red-800'
              }`}>
                {useMockData ? 'Mode développement' : 'Erreur'}
              </p>
              <p className={`text-sm mt-1 ${
                useMockData ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {error}
              </p>
              {useMockData && (
                <p className="text-xs text-yellow-500 mt-2">
                  💡 Pour corriger: Créez la route <code className="bg-yellow-100 px-1 rounded">GET /api/payments/summary-by-school</code> dans votre backend NestJS
                </p>
              )}
            </div>
            <button
              onClick={() => setError(null)}
              className={`flex-shrink-0 transition ${
                useMockData 
                  ? 'text-yellow-400 hover:text-yellow-600' 
                  : 'text-red-400 hover:text-red-600'
              }`}
              aria-label="Fermer"
            >
              ✕
            </button>
          </div>
        )}

        {/* --- INFOS DU DASHBOARD (CARTES) --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg text-green-600 shadow-sm"><TrendingUp size={20}/></div>
            <div>
              <p className="text-xs text-green-700 font-bold uppercase">Encaissé</p>
              <p className="text-xl font-black text-green-900">{stats.totalPaid} €</p>
            </div>
          </div>
          <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg text-yellow-600 shadow-sm"><Clock size={20}/></div>
            <div>
              <p className="text-xs text-yellow-700 font-bold uppercase">En attente</p>
              <p className="text-xl font-black text-yellow-900">{stats.totalPending} €</p>
            </div>
          </div>
          <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg text-red-600 shadow-sm"><AlertCircle size={20}/></div>
            <div>
              <p className="text-xs text-red-700 font-bold uppercase">En retard</p>
              <p className="text-xl font-black text-red-900">{stats.overdueCount}</p>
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
            {["all", "paid", "pending", "overdue"].map((key) => (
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
                  <Table.Cell className="font-bold">{school.schoolName}</Table.Cell>
                  <Table.Cell className="font-medium">{school.currentMonthAmount} €</Table.Cell>
                  <Table.Cell className="font-black text-indigo-700 bg-indigo-50/30 italic">
                    {school.totalPaidLifetime} €
                  </Table.Cell>
                  <Table.Cell>
                    {getStatusBadge(school.lastPaymentStatus)}
                  </Table.Cell>
                  <Table.Cell className="text-sm text-gray-600">
                    <div className="flex flex-col gap-1">
                      <span>✅ Payés : {school.paidCount}</span>
                      <span>⏳ En attente : {school.pendingCount}</span>
                      <span>⚠️ En retard : {school.overdueCount}</span>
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
    </div>
  );
}