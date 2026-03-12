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
  num_siret: z.string().length(14, "Le SIRET doit contenir exactement 14 chiffres"),
  adresse: z.string().min(3, "L'adresse est requise"),
  ville: z.string().min(2, "La ville est requise"),
  code_postal: z.string().min(4, "Le code postal est requis"),
  plan_type: z.enum(["ENGAGEMENT", "SANS_ENGAGEMENT", "NEED_TO_CONTACT"]),
  payment_status: z.enum(["ACTIF", "EN_ATTENTE", "BLOQUÉ"]),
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
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/schools/${schoolId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          reset({
            name: data.name,
            num_siret: data.num_siret,
            adresse: data.adresse,
            ville: data.ville,
            code_postal: data.code_postal,
            plan_type: data.plan_type ?? "NEED_TO_CONTACT",
            payment_status: data.payment_status ?? "EN_ATTENTE",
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

  const onSubmit = async (values: FormValues) => {
    const token = Cookies.get("token");

    if (!token) {
      toast.error("Accès refusé", { description: "Vous n'êtes pas connecté." });
      return;
    }

    try {
      // Utilise l'endpoint admin pour un contrôle total (plan_type, payment_status inclus)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/schools/${schoolId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        toast.success("Modifications enregistrées !", {
          description: "L'auto-école a été mise à jour avec succès.",
        });
        router.push(`/schools/${schoolId}`);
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
              Modifier l&apos;école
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
              Nom de l&apos;école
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
              Numéro SIRET <span className="text-gray-400 font-normal">(14 chiffres)</span>
            </label>
            <input
              id="siret"
              {...register("num_siret")}
              type="text"
              maxLength={14}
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

          {/* Champs admin uniquement */}
          <div className="md:col-span-2 border-t border-gray-100 pt-4 mt-2">
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-3">
              Paramètres administrateur
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700" htmlFor="plan_type">
                  Type de plan
                </label>
                <select
                  id="plan_type"
                  {...register("plan_type")}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.plan_type ? "border-red-500" : "border-gray-200"
                  }`}
                >
                  <option value="ENGAGEMENT">Avec Engagement</option>
                  <option value="SANS_ENGAGEMENT">Sans Engagement</option>
                  <option value="NEED_TO_CONTACT">À Contacter</option>
                </select>
                {errors.plan_type && <p className="text-xs text-red-500">{errors.plan_type.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700" htmlFor="payment_status">
                  Statut de paiement
                </label>
                <select
                  id="payment_status"
                  {...register("payment_status")}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.payment_status ? "border-red-500" : "border-gray-200"
                  }`}
                >
                  <option value="ACTIF">Actif</option>
                  <option value="EN_ATTENTE">En Attente</option>
                  <option value="BLOQUÉ">Bloqué</option>
                </select>
                {errors.payment_status && <p className="text-xs text-red-500">{errors.payment_status.message}</p>}
              </div>
            </div>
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