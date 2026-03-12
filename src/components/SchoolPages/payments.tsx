"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import Cookies from "js-cookie";
import Button from "../Button";
import { Calendar, CreditCard, CheckCircle, Clock, AlertCircle } from "lucide-react";

interface Payment {
  _id: string;
  ownerId: string;
  schoolId: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  paidDate?: string;
  dueDate: string;
  invoiceNumber: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

const statusConfig = {
  paid: {
    label: "Payé",
    icon: CheckCircle,
    bg: "bg-green-100",
    text: "text-green-800",
    border: "border-green-200",
  },
  pending: {
    label: "En attente",
    icon: Clock,
    bg: "bg-yellow-100",
    text: "text-yellow-800",
    border: "border-yellow-200",
  },
  overdue: {
    label: "En retard",
    icon: AlertCircle,
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-200",
  },
};

export default function PaymentsPage() {
  const params = useParams();
  const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      const token = Cookies.get("token");

      if (!token) {
        toast.error("Non autorisé", { description: "Veuillez vous connecter." });
        setIsLoading(false);
        return;
      }

      if (!schoolId) {
        toast.error("Erreur", { description: "ID école manquant." });
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/payments/school/${schoolId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          await response.text();
          toast.error("Erreur", {
            description: `Impossible de charger les paiements (${response.status})`,
          });
          return;
        }

        const data = await response.json();
        setPayments(data);
      } catch (error) {
        toast.error("Erreur réseau", {
          description: "Le serveur est injoignable.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, [schoolId]);

  const handleMarkAsPaid = async (paymentId: string) => {
    const token = Cookies.get("token");

    if (!token) {
      toast.error("Non autorisé", { description: "Veuillez vous connecter." });
      return;
    }

    setActionLoading(paymentId);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/payments/${paymentId}/pay`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        toast.error("Erreur", {
          description: "Impossible de marquer comme payé.",
        });
        return;
      }

      const updatedPayment = await response.json();
      setPayments((prev) =>
        prev.map((p) => (p._id === paymentId ? updatedPayment : p))
      );
      toast.success("Succès", { description: "Paiement marqué comme payé." });
    } catch (error) {
      toast.error("Erreur", { description: "Une erreur s'est produite." });
    } finally {
      setActionLoading(null);
    }
  };

  // Grouper les paiements par année
  const groupedPayments = payments.reduce((acc, payment) => {
    const year = new Date(payment.createdAt).getFullYear().toString();
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(payment);
    return acc;
  }, {} as Record<string, Payment[]>);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatMonth = (date: string) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      month: "long",
      year: "numeric",
    }).toUpperCase();
  };

  if (isLoading) {
    return (
      <section className="bg-white rounded-lg p-8 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-500">Chargement des paiements...</p>
      </section>
    );
  }

  if (payments.length === 0) {
    return (
      <section className="bg-white rounded-lg p-8 flex flex-col items-center justify-center text-center">
        <CreditCard size={48} className="text-gray-300 mb-4" />
        <p className="text-gray-500 text-lg mb-2">Aucun paiement enregistré</p>
        <p className="text-gray-400 text-sm">
          Les paiements apparaîtront ici une fois qu&#39;ils seront créés.
        </p>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-lg space-y-6 pt-4 px-2">
      {Object.keys(groupedPayments)
        .sort((a, b) => parseInt(b) - parseInt(a))
        .map((year) => (
          <div key={year}>
            <p className="font-semibold text-lg mb-3">{year}</p>
            <div className="space-y-2">
              {groupedPayments[year]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((payment) => {
                  // Statut visuel basé sur la date d'échéance, indépendamment du champ DB
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const deadline = new Date(payment.dueDate ?? payment.createdAt);
                  deadline.setHours(0, 0, 0, 0);
                  const visualKey: "paid" | "pending" | "overdue" =
                    payment.status === "paid"
                      ? "paid"
                      : deadline > today
                      ? "pending"
                      : "overdue";
                  const statusInfo = statusConfig[visualKey];
                  const StatusIcon = statusInfo.icon;

                  return (
                    <div
                      key={payment._id}
                      className={`bg-gray-50 rounded-md p-4 shadow-sm flex gap-3 lg:items-center justify-between flex-col lg:flex-row border ${statusInfo.border}`}
                    >
                      <div className="flex flex-col flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-gray-900">
                            {formatMonth(payment.createdAt)}
                          </p>
                          <span
                            className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusInfo.bg} ${statusInfo.text} flex items-center gap-1`}
                          >
                            <StatusIcon size={12} />
                            {statusInfo.label}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-1">
                          {payment.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            Échéance: {formatDate(payment.dueDate)}
                          </span>
                          {payment.status === "paid" ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle size={12} />
                              Payé le : {formatDate(payment.paidDate ?? payment.createdAt)}
                            </span>
                          ) : visualKey === "overdue" ? (
                            <span className="flex items-center gap-1 text-red-500">
                              <AlertCircle size={12} />
                              Dû depuis le : {formatDate(payment.dueDate)}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-orange-500">
                              <Clock size={12} />
                              Attendu le : {formatDate(payment.dueDate)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">
                            {payment.amount} €
                          </p>
                          <p className="text-xs text-gray-500">
                            {payment.invoiceNumber}
                          </p>
                        </div>

                        {payment.status !== "paid" && (
                          <div className="flex flex-row gap-2">
                            <Button
                              size="sm"
                              icon={<CheckCircle size={16} />}
                              variant="success"
                              onClick={() => handleMarkAsPaid(payment._id)}
                              disabled={actionLoading === payment._id}
                            >
                              {actionLoading === payment._id
                                ? "..."
                                : "Marquer payé"}
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
    </section>
  );
}
