"use client";

import TitleHeader from "@/components/TitleHeader";
import { Table } from "@/components/Table";
import Button from "@/components/Button";
import { ArrowLeft, Download, File } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
  invoiceNumber?: string;
  schoolId?: string | {
    _id: string;
    name?: string;
    total_paid_lifetime?: number;
    email?: string;
    phone?: string;
  };
}

// Interface pour l'historique mensuel d'un paiement
interface MonthlyPayment {
  _id: string;
  month: string; // Format: "2026-01" (Année-Mois)
  monthLabel: string; // Format: "Janvier 2026"
  amount: number;
  status: "pending" | "paid" | "overdue";
  paidDate: string | null;
  dueDate: string;
  invoiceNumber?: string;
}

// Interface pour les informations de l'école
interface SchoolInfo {
  _id: string;
  name: string;
  total_paid_lifetime: number;
  email?: string;
  phone?: string;
}

export default function SchoolPaymentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const schoolId = params.id as string;

  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo | null>(null);
  const [payments, setPayments] = useState<MonthlyPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);

  // Fonction pour récupérer le token proprement
  const getCleanToken = () => {
    return Cookies.get('token') || "";
  };

  const normalizeStatus = (status: string | undefined): "pending" | "paid" | "overdue" => {
    const value = (status || "").toLowerCase();
    if (value === "paid" || value === "payé") return "paid";
    if (value === "overdue" || value === "en_retard" || value === "late") return "overdue";
    return "pending";
  };

  const toMonthLabel = (dateValue: string | null | undefined) => {
    if (!dateValue) return "Période non définie";
    const date = new Date(dateValue);
    return date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  };

  // Fonction pour décoder le JWT et extraire le rôle
  const getUserRoleFromToken = () => {
    try {
      const token = getCleanToken();
      if (!token) return null;

      const payload = token.split('.')[1];
      if (!payload) return null;

      const decodedPayload = JSON.parse(atob(payload));
      return decodedPayload.role || null;
    } catch (error) {
      console.error("Erreur lors du décodage du token:", error);
      return null;
    }
  };

  // Protection de route au chargement
  useEffect(() => {
    const role = getUserRoleFromToken();
    setUserRole(role);

    // Seuls les SUPER_ADMIN et OWNER peuvent accéder
    if (role !== "SUPER_ADMIN" && role !== "OWNER") {
      console.warn("Accès refusé");
      router.push("/login");
      return;
    }
  }, [router]);

  // Fetch de l'historique des paiements pour cette école
  const fetchSchoolPayments = async () => {
    try {
      setIsLoading(true);
      const cleanToken = getCleanToken();

      if (!cleanToken) {
        console.error("Token d'authentification non trouvé");
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/api/payments/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cleanToken}`,
        },
      });

      if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);

      const result = await response.json();
      const rawPayments: RawPayment[] = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
        ? result.data
        : [];

      const schoolPayments = rawPayments.filter((payment) => {
        const schoolRef = payment.schoolId;
        const paymentSchoolId = typeof schoolRef === "string" ? schoolRef : schoolRef?._id;
        return paymentSchoolId === schoolId;
      });

      const mappedPayments: MonthlyPayment[] = schoolPayments
        .map((payment) => {
          const referenceDate = payment.dueDate || payment.createdAt || new Date().toISOString();
          const month = referenceDate.slice(0, 7);
          return {
            _id: payment._id,
            month,
            monthLabel: toMonthLabel(referenceDate),
            amount: Number(payment.amount || 0),
            status: normalizeStatus(payment.status),
            paidDate: payment.paidDate || null,
            dueDate: payment.dueDate || payment.createdAt || new Date().toISOString(),
            invoiceNumber: payment.invoiceNumber,
          };
        })
        .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());

      setPayments(mappedPayments);

      const schoolRef = schoolPayments[0]?.schoolId;
      const paidLifetime = mappedPayments
        .filter((payment) => payment.status === "paid")
        .reduce((sum, payment) => sum + payment.amount, 0);

      if (typeof schoolRef === "object" && schoolRef?._id) {
        setSchoolInfo({
          _id: schoolRef._id,
          name: schoolRef.name || "Auto-école",
          total_paid_lifetime: typeof schoolRef.total_paid_lifetime === "number" ? schoolRef.total_paid_lifetime : paidLifetime,
          email: schoolRef.email,
          phone: schoolRef.phone,
        });
      } else {
        setSchoolInfo({
          _id: schoolId,
          name: "Auto-école",
          total_paid_lifetime: paidLifetime,
        });
      }
    } catch (error) {
      console.error("Erreur lors du chargement:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (schoolId) {
      fetchSchoolPayments();
    }
  }, [schoolId]);

  // Changer le statut d'un paiement mensuel (SUPER_ADMIN uniquement)
  const handleStatusChange = async (paymentId: string, newStatus: string) => {
    if (userRole !== "SUPER_ADMIN") {
      alert("Seul le SUPER_ADMIN peut modifier les statuts");
      return;
    }

    try {
      setUpdatingPaymentId(paymentId);
      
      // Mise à jour locale immédiate
      setPayments((prevPayments) =>
        prevPayments.map((payment) =>
          payment._id === paymentId
            ? { ...payment, status: newStatus as "pending" | "paid" | "overdue" }
            : payment
        )
      );
      
      const cleanToken = getCleanToken();
      
      if (!cleanToken) {
        alert("Token d'authentification non trouvé");
        await fetchSchoolPayments();
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cleanToken}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      // Recharger pour synchroniser
      await fetchSchoolPayments();
    } catch (error) {
      console.error("Erreur lors de la mise à jour du statut:", error);
      alert("Erreur lors de la mise à jour du statut");
      await fetchSchoolPayments();
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  // Télécharger la facture PDF
  const handleDownloadInvoice = async (paymentId: string, monthLabel: string) => {
    try {
      setDownloadingInvoiceId(paymentId);
      const cleanToken = getCleanToken();
      
      if (!cleanToken) {
        alert("Token d'authentification non trouvé");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/pdf`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${cleanToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `facture_${schoolInfo?.name.replace(/\s+/g, '_')}_${monthLabel}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Erreur lors du téléchargement de la facture:", error);
      alert("Erreur lors du téléchargement de la facture");
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  // Fonction pour obtenir les styles dynamiques du statut
  const getStatusStyles = (status: string) => {
    if (status === "paid") {
      return "bg-green-100 text-green-800 border-green-300 hover:bg-green-200";
    } else if (status === "pending") {
      return "bg-yellow-100 text-yellow-800 border-yellow-300 hover:bg-yellow-200";
    } else if (status === "overdue") {
      return "bg-red-100 text-red-800 border-red-300 hover:bg-red-200";
    }
    return "bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200";
  };

  // Badge de statut (non modifiable pour OWNER)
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

  // Protection de rendu
  if (userRole === null || (userRole !== "SUPER_ADMIN" && userRole !== "OWNER")) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500 font-medium">Vérification des permissions...</p>
        </div>
      </div>
    );
  }

  const stats = {
    totalPaid: payments.filter(p => p.status === "paid").reduce((sum, p) => sum + p.amount, 0),
    totalPending: payments.filter(p => p.status === "pending").reduce((sum, p) => sum + p.amount, 0),
    overdueCount: payments.filter(p => p.status === "overdue").length,
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-lg p-4 lg:p-6 space-y-6">
        {/* Header avec bouton retour */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button 
              icon={<ArrowLeft size={16} />} 
              variant="ghost" 
              size="md"
              onClick={() => router.push("/payments")}
            >
              Retour
            </Button>
            <TitleHeader
              title={`Historique - ${schoolInfo?.name || "..."}`}
              subtitle="Détails des paiements mensuels"
            />
          </div>
          <Button icon={<Download size={16} />} variant="secondary" size="md">
            Exporter PDF
          </Button>
        </div>

        {/* Informations de l'école */}
        {schoolInfo && (
          <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
            <h3 className="text-lg font-bold text-indigo-900 mb-2">{schoolInfo.name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-indigo-600 font-medium">Total versé (LTV)</p>
                <p className="text-2xl font-black text-indigo-900">{schoolInfo.total_paid_lifetime} €</p>
              </div>
              <div>
                <p className="text-indigo-600 font-medium">Email</p>
                <p className="text-indigo-900">{schoolInfo.email || "Non renseigné"}</p>
              </div>
              <div>
                <p className="text-indigo-600 font-medium">Téléphone</p>
                <p className="text-indigo-900">{schoolInfo.phone || "Non renseigné"}</p>
              </div>
            </div>
          </div>
        )}

        {/* Statistiques des paiements */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 border border-green-100 rounded-xl">
            <p className="text-xs text-green-700 font-bold uppercase">Total Payé</p>
            <p className="text-2xl font-black text-green-900">{stats.totalPaid} €</p>
          </div>
          <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl">
            <p className="text-xs text-yellow-700 font-bold uppercase">En Attente</p>
            <p className="text-2xl font-black text-yellow-900">{stats.totalPending} €</p>
          </div>
          <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
            <p className="text-xs text-red-700 font-bold uppercase">En Retard</p>
            <p className="text-2xl font-black text-red-900">{stats.overdueCount}</p>
          </div>
        </div>

        {/* Tableau de l'historique */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <p className="text-sm text-gray-500 font-medium">Chargement de l&apos;historique...</p>
            </div>
          </div>
        ) : (
          <Table>
            <Table.Head>
              <Table.HeadCell>Période</Table.HeadCell>
              <Table.HeadCell>Montant</Table.HeadCell>
              <Table.HeadCell>Échéance</Table.HeadCell>
              <Table.HeadCell>Statut</Table.HeadCell>
              <Table.HeadCell>Date de Paiement</Table.HeadCell>
              <Table.HeadCell>Actions</Table.HeadCell>
            </Table.Head>
            <Table.Body>
              {payments.map((payment) => (
                <Table.Row key={payment._id}>
                  <Table.Cell className="font-bold">{payment.monthLabel}</Table.Cell>
                  <Table.Cell className="font-medium">{payment.amount} €</Table.Cell>
                  <Table.Cell className="text-sm">
                    {new Date(payment.dueDate).toLocaleDateString("fr-FR")}
                  </Table.Cell>
                  <Table.Cell>
                    {userRole === "SUPER_ADMIN" ? (
                      <select
                        value={payment.status}
                        onChange={(e) => handleStatusChange(payment._id, e.target.value)}
                        disabled={updatingPaymentId === payment._id}
                        className={`px-3 py-1.5 text-xs font-bold uppercase rounded-lg border-2 cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed ${getStatusStyles(payment.status)} [&>option]:bg-white [&>option]:text-black [&>option]:font-normal`}
                        style={{ backgroundImage: 'none' }}
                      >
                        <option value="pending" className="bg-white text-black">En attente</option>
                        <option value="paid" className="bg-white text-black">Payé</option>
                        <option value="overdue" className="bg-white text-black">En retard</option>
                      </select>
                    ) : (
                      getStatusBadge(payment.status)
                    )}
                  </Table.Cell>
                  <Table.Cell className="text-sm">
                    {payment.paidDate ? new Date(payment.paidDate).toLocaleDateString("fr-FR") : "-"}
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex gap-2">
                      {userRole === "SUPER_ADMIN" && (
                        <Button 
                          icon={<File size={14} />} 
                          size="sm" 
                          variant="secondary"
                          onClick={() => handleDownloadInvoice(payment._id, payment.monthLabel)}
                          disabled={downloadingInvoiceId === payment._id}
                        >
                          {downloadingInvoiceId === payment._id ? "..." : "Facture"}
                        </Button>
                      )}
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
