"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/Button";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Cookies from "js-cookie";

// Schéma de validation frontend (Zod)
const formSchema = z.object({
  nom: z.string().min(2, "Le nom est requis"),
  prenom: z.string().min(2, "Le prénom est requis"),
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 8 caractères"),
  tel: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewStaffPage() {
  const router = useRouter();
  const params = useParams();
  const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (values: FormValues) => {
    const token = Cookies.get("token");

    if (!token || !schoolId) {
      toast.error("Erreur", { description: "Vous n'êtes pas connecté ou ID de l'école manquant." });
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/schools/${schoolId}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        toast.success("Succès !", { description: "L'employé a été ajouté à l'auto-école." });
        router.push(`/schools/${schoolId}`); // Redirection vers la page de l'école
      } else {
        const errorData = await response.json();
        toast.error("Erreur", { description: errorData.message || "Impossible de créer l'employé." });
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
      toast.error("Erreur réseau", { description: "Impossible de se connecter au serveur." });
    }
  };

  return (
    <section className="space-y-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-lg p-4 lg:p-6 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Ajouter un Employé (Staff)
            </h1>
            <p className="text-sm text-gray-500">
              Cet utilisateur aura accès à la gestion de cette auto-école.
            </p>
          </div>
          <Button link={`/schools/${schoolId}`} variant="secondary" size="sm">
            Retour
          </Button>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit(onSubmit)}>
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="nom">Nom</label>
            <input
              id="nom"
              {...register("nom")}
              type="text"
              placeholder="Dupont"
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
              placeholder="Jean"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.prenom ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.prenom && <p className="text-xs text-red-500">{errors.prenom.message}</p>}
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">Email professionnel</label>
            <input
              id="email"
              {...register("email")}
              type="email"
              placeholder="jean.dupont@autoecole.fr"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.email ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="password">Mot de passe provisoire</label>
            <input
              id="password"
              {...register("password")}
              type="password"
              placeholder="••••••••"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.password ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="tel">Téléphone (Optionnel)</label>
            <input
              id="tel"
              {...register("tel")}
              type="tel"
              placeholder="06 12 34 56 78"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Note de sécurité pour l'UI */}
          <div className="md:col-span-2 bg-blue-50 text-blue-800 text-xs p-3 rounded-md border border-blue-100 mt-2">
            💡 <strong>Note :</strong> Ce compte aura automatiquement le rôle <b>STAFF</b> et sera lié uniquement à cette auto-école.
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-2 pt-2">
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? "Création en cours..." : "Ajouter l'employé"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}