"use client";

import { useState, useEffect } from "react";
import { CheckCircle, Clock, AlertCircle } from "lucide-react";
import { handleUnauthorized } from "@/services/api";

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

// Interface pour les données de paiement
interface Payment {
  _id: string;
  amount: number;
  status: "pending" | "paid";
  paidDate: string | null;
  schoolId: {
    _id: string;
    name: string;
    total_paid_lifetime: number;
  };
}

export default function PaymentsTable() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(null);

  // Fonction pour récupérer les paiements
  const fetchPayments = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Garde : Vérifier que l'URL API est configurée
      if (!API_BASE_URL) {
        setError("Configuration API manquante. Veuillez définir NEXT_PUBLIC_API_URL dans .env");
        setIsLoading(false);
        return;
      }

      // Récupération du token depuis le localStorage
      const token = localStorage.getItem("access_token");
      
      if (!token) {
        throw new Error("Token d'authentification non trouvé");
      }

      const response = await fetch(`${API_BASE_URL}/api/payments/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      // Intercepteur 401 : Session expirée - Redirection immédiate
      if (response.status === 401) {
        return await handleUnauthorized();
      }

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      setPayments(data);
    } catch (err) {
      console.error("Erreur lors du chargement des paiements:", err);
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour valider un paiement
  const handleValidatePayment = async (paymentId: string) => {
    try {
      setUpdatingPaymentId(paymentId);

      // Garde : Vérifier que l'URL API est configurée
      if (!API_BASE_URL) {
        alert("Configuration API manquante");
        return;
      }

      const token = localStorage.getItem("access_token");
      
      if (!token) {
        throw new Error("Token d'authentification non trouvé");
      }

      const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/pay`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const updatedPayment = await response.json();

      // Mise à jour locale du tableau sans recharger
      setPayments((prevPayments) =>
        prevPayments.map((payment) =>
          payment._id === paymentId
            ? { ...payment, status: "paid", paidDate: updatedPayment.paidDate || new Date().toISOString() }
            : payment
        )
      );
    } catch (err) {
      console.error("Erreur lors de la validation du paiement:", err);
      alert("Erreur lors de la validation du paiement");
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  // Chargement initial des paiements
  useEffect(() => {
    fetchPayments();
  }, []);

  // Formatage de la date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Formatage du montant
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  // Composant Badge pour les statuts
  const StatusBadge = ({ status }: { status: "pending" | "paid" }) => {
    const config = {
      pending: {
        label: "En attente",
        color: "bg-yellow-100 text-yellow-800 border-yellow-300",
        icon: Clock,
      },
      paid: {
        label: "Payé",
        color: "bg-green-100 text-green-800 border-green-300",
        icon: CheckCircle,
      },
    };

    const { label, color, icon: Icon } = config[status];

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${color}`}>
        <Icon className="w-3.5 h-3.5" />
        {label}
      </span>
    );
  };

  // Squelette de chargement
  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Auto-École
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date de Paiement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  LTV de l&apos;école
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[...Array(5)].map((_, index) => (
                <tr key={index} className="animate-pulse">
                  <td className="px-6 py-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-6 bg-gray-200 rounded-full w-24"></div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-8 bg-gray-200 rounded w-28"></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Gestion des erreurs
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <div>
            <h3 className="text-sm font-semibold text-red-800">Erreur de chargement</h3>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
        <button
          onClick={fetchPayments}
          className="mt-4 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  // Aucun paiement trouvé
  if (payments.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun paiement trouvé</h3>
        <p className="text-sm text-gray-500">Il n&apos;y a aucun paiement à afficher pour le moment.</p>
      </div>
    );
  }

  // Tableau des paiements
  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Auto-École
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Montant
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date de Paiement
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                LTV de l&apos;école
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {payments.map((payment) => (
              <tr key={payment._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {payment.schoolId.name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-gray-900">
                    {formatAmount(payment.amount)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={payment.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600">
                    {formatDate(payment.paidDate)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {formatAmount(payment.schoolId.total_paid_lifetime)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {payment.status === "pending" ? (
                    <button
                      onClick={() => handleValidatePayment(payment._id)}
                      disabled={updatingPaymentId === payment._id}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
                    >
                      {updatingPaymentId === payment._id ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Validation...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>Valider le paiement</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-md cursor-not-allowed">
                      <CheckCircle className="w-4 h-4" />
                      <span>Déjà payé</span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
