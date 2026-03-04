"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Cookies from "js-cookie";
import { toast } from "sonner";
import Button from "@/components/Button";
import { API_BASE_URL } from "@/services/api";

type UserDetails = {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  tel?: string;
  role?: string;
  createdAt?: string;
  updatedAt?: string;
};

export default function SchoolUserViewPage() {
  const params = useParams();
  const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const userId = Array.isArray(params?.userid) ? params.userid[0] : params?.userid;

  const [user, setUser] = useState<UserDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = Cookies.get("token");

      if (!token || !schoolId || !userId) {
        toast.error("ID manquant ou non autorisé");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          toast.error("Erreur", {
            description: "Impossible de charger les données de l'employé.",
          });
          return;
        }

        const payload = await response.json();
        const userData = payload?.data ?? payload;
        setUser(userData);
      } catch {
        toast.error("Erreur réseau", {
          description: "Le serveur est injoignable.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [schoolId, userId]);

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-500">Chargement du profil...</p>
      </div>
    );
  }

  return (
    <section className="space-y-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-lg p-4 lg:p-6 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Détails de l&apos;employé</h1>
            <p className="text-sm text-gray-500">Consultation en lecture seule.</p>
          </div>
          <Button link={`/schools/${schoolId}`} variant="secondary" size="sm">
            Retour
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Nom</p>
            <p className="font-medium text-gray-900">{user?.nom || "-"}</p>
          </div>
          <div>
            <p className="text-gray-500">Prénom</p>
            <p className="font-medium text-gray-900">{user?.prenom || "-"}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-gray-500">Email</p>
            <p className="font-medium text-gray-900">{user?.email || "-"}</p>
          </div>
          <div>
            <p className="text-gray-500">Téléphone</p>
            <p className="font-medium text-gray-900">{user?.tel || "-"}</p>
          </div>
          <div>
            <p className="text-gray-500">Rôle</p>
            <p className="font-medium text-gray-900">{user?.role || "-"}</p>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-gray-100 flex gap-2">
          <Button link={`/schools/${schoolId}/users/${userId}/edit`} variant="primary" size="md">
            Modifier
          </Button>
          <Button link={`/schools/${schoolId}`} variant="secondary" size="md">
            Retour
          </Button>
        </div>
      </div>
    </section>
  );
}
