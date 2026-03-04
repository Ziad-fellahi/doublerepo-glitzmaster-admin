"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/Button"; // Ajuste le chemin selon ton projet
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Cookies from "js-cookie";
import { API_BASE_URL } from "@/services/api";

// 1. Le schéma de validation (Zod) - On ne met pas le mot de passe ici
const formSchema = z.object({
  nom: z.string().min(2, "Le nom est requis"),
  prenom: z.string().min(2, "Le prénom est requis"),
  email: z.string().email("Email invalide"),
  tel: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function EditStaffPage() {
  const router = useRouter();
  const params = useParams();
  
  // Récupération des IDs depuis l'URL dynamique de Next.js
  const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const userId = Array.isArray(params?.userid) ? params.userid[0] : params?.userid;

  const [isLoading, setIsLoading] = useState(true);

  // 2. Initialisation du formulaire
  const {
    register,
    handleSubmit,
    reset, // 🌟 Magique : sert à pré-remplir les inputs !
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  // 3. Récupérer les données de l'employé au chargement de la page
  useEffect(() => {
    const fetchUser = async () => {
      const token = Cookies.get("token");

      if (!token || !userId) {
        toast.error("Non autorisé ou ID manquant");
        router.push(`/schools/${schoolId}`);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const payload = await response.json();
          const userData = payload?.data ?? payload;
          // On injecte les données récupérées directement dans le formulaire
          reset({
            nom: userData.nom,
            prenom: userData.prenom,
            email: userData.email,
            tel: userData.tel || "",
          });
        } else {
          toast.error("Erreur", { description: "Impossible de charger les données de l'employé." });
          router.push(`/schools/${schoolId}`);
        }
      } catch (error) {
        console.error("Erreur réseau:", error);
        toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [userId, schoolId, reset, router]);

  // 4. Soumettre les modifications au Backend
  const onSubmit = async (values: FormValues) => {
    const token = Cookies.get("token");

    if (!token) return;

    try {
      // 🚀 On utilise PATCH pour mettre à jour
      const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        toast.success("Modifications enregistrées ! 🎉", {
          description: "Le profil de l'employé a été mis à jour.",
        });
        router.push(`/schools/${schoolId}`); // Retour à la liste
      } else {
        const errorData = await response.json();
        toast.error("Erreur lors de la modification", {
          description: errorData.message || "Une erreur inattendue est survenue.",
        });
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
      toast.error("Erreur réseau", { description: "Impossible de se connecter au serveur." });
    }
  };

  // Affichage du loader pendant la récupération des données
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
            <h1 className="text-xl font-semibold text-gray-900">
              Modifier l'employé
            </h1>
            <p className="text-sm text-gray-500">
              Mettez à jour les informations de ce membre du staff.
            </p>
          </div>
          <Button link={`/schools/${schoolId}`} variant="secondary" size="sm">
            Annuler
          </Button>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit(onSubmit)}>
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="nom">Nom</label>
            <input
              id="nom"
              {...register("nom")}
              type="text"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.nom ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.nom && <p className="text-xs text-red-500">{errors.nom.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="prenom">Prénom</label>
            <input
              id="prenom"
              {...register("prenom")}
              type="text"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.prenom ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.prenom && <p className="text-xs text-red-500">{errors.prenom.message}</p>}
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">Email</label>
            <input
              id="email"
              {...register("email")}
              type="email"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.email ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-sm font-medium text-gray-700" htmlFor="tel">Téléphone</label>
            <input
              id="tel"
              {...register("tel")}
              type="tel"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-2 pt-4 border-t border-gray-100 mt-2">
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? "Enregistrement..." : "Enregistrer les modifications"}
            </Button>
            <Button link={`/schools/${schoolId}`} variant="secondary" size="md">
              Annuler
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}