"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/Button"; 
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Cookies from "js-cookie";

const formSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  num_siret: z.string().min(9, "Le SIRET est requis et doit être valide"),
  adresse: z.string().min(3, "L'adresse est requise"),
  ville: z.string().min(2, "La ville est requise"),
  code_postal: z.string().min(4, "Le code postal est requis"),
});

type FormValues = z.infer<typeof formSchema>;

export default function EditSchoolPage() {
  const router = useRouter();
  const params = useParams();
  const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset, 
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    const fetchSchool = async () => {
      const token = Cookies.get("token");

      if (!token || !schoolId) {
        toast.error("Non autorisé ou ID manquant");
        router.push("/schools");
        return;
      }

      try {
        const response = await fetch(`http://localhost:4000/api/schools/${schoolId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          // 🔥 MAGIE DE REACT HOOK FORM : On injecte les données de la DB directement dans les inputs !
          reset({
            name: data.name,
            num_siret: data.num_siret,
            adresse: data.adresse,
            ville: data.ville,
            code_postal: data.code_postal,
          });
        } else {
          toast.error("Erreur", { description: "Impossible de charger les données de l'école." });
          router.push("/schools");
        }
      } catch (error) {
        console.error("Erreur réseau:", error);
        toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchool();
  }, [schoolId, reset, router]);

  // 4. Soumettre les modifications au Backend
  const onSubmit = async (values: FormValues) => {
    const token = Cookies.get("token");

    if (!token) {
      toast.error("Accès refusé", { description: "Vous n'êtes pas connecté." });
      return;
    }

    try {
      // On utilise PATCH (ou PUT selon ce que tu as défini dans ton SchoolsController)
      const response = await fetch(`http://localhost:4000/api/schools/${schoolId}`, {
        method: "PATCH", 
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        toast.success("Modifications enregistrées ! 🎉", {
          description: "L'auto-école a été mise à jour avec succès.",
        });
        router.push(`/schools/${schoolId}`); // Redirige vers la page de détails de l'école
      } else {
        const errorData = await response.json();
        // C'est ici que s'affichera ton "Ce numéro SIRET est déjà utilisé" envoyé par le backend !
        toast.error("Erreur lors de la modification", {
          description: errorData.message || "Une erreur inattendue est survenue.",
        });
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
      toast.error("Erreur réseau", { description: "Impossible de se connecter au serveur." });
    }
  };

  // Affichage pendant le chargement initial
  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-500">Chargement des informations...</p>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="bg-white rounded-lg p-4 lg:p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Modifier l'école
            </h1>
            <p className="text-sm text-gray-500">
              Mettez à jour les informations de cette auto-école.
            </p>
          </div>
          <Button link={`/schools/${schoolId}`} variant="secondary" size="sm">
            Annuler
          </Button>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit(onSubmit)}>
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="name">
              Nom de l'école
            </label>
            <input
              id="name"
              {...register("name")}
              type="text"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.name ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="siret">
              Numéro SIRET
            </label>
            <input
              id="siret"
              {...register("num_siret")}
              type="text"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.num_siret ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.num_siret && <p className="text-xs text-red-500">{errors.num_siret.message}</p>}
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="adresse">
              Adresse
            </label>
            <input
              id="adresse"
              {...register("adresse")}
              type="text"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.adresse ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.adresse && <p className="text-xs text-red-500">{errors.adresse.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="ville">
              Ville
            </label>
            <input
              id="ville"
              {...register("ville")}
              type="text"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.ville ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.ville && <p className="text-xs text-red-500">{errors.ville.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="code_postal">
              Code Postal
            </label>
            <input
              id="code_postal"
              {...register("code_postal")}
              type="text"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.code_postal ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.code_postal && <p className="text-xs text-red-500">{errors.code_postal.message}</p>}
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-2 pt-4 border-t border-gray-100 mt-2">
            <Button 
              type="submit" 
              variant="primary" 
              size="md" 
              disabled={isSubmitting}
            >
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