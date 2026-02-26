"use client";

import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  num_siret: z.string().min(9, "Le SIRET est requis et doit être valide"),
  adresse: z.string().min(3, "L'adresse est requise"),
  ville: z.string().min(2, "La ville est requise"),
  code_postal: z.string().min(4, "Le code postal est requis"),
  plan_type: z.enum(["ENGAGEMENT", "SANS_ENGAGEMENT", "NEED_TO_CONTACT"], {
    required_error: "Veuillez sélectionner un plan",
  }),
});

type FormValues = z.infer<typeof formSchema>;

const getCookie = (name: string) => {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
  return null;
};

export default function NewSchoolPage() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      plan_type: "ENGAGEMENT",
    },
  });

  const onSubmit = async (values: FormValues) => {
    const token = getCookie("token");

    if (!token) {
      toast.error("Accès refusé", {
        description: "Vous n'êtes pas connecté (Aucun token trouvé).",
      });
      return;
    }

    try {
      const response = await fetch("http://localhost:4000/api/schools", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        // Avec Sonner, on utilise simplement toast.success !
        toast.success("Auto-école créée avec succès !");
        router.push("/schools");
      } else {
        const errorData = await response.json();
        toast.error("Erreur lors de la création", {
          description: errorData.message || "Une erreur inattendue est survenue.",
        });
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
      toast.error("Erreur réseau", {
        description: "Impossible de se connecter au serveur.",
      });
    }
  };

  return (
    <section className="space-y-6">
      <div className="bg-white rounded-lg p-4 lg:p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Ajouter une école
            </h1>
            <p className="text-sm text-gray-500">
              Créez une nouvelle auto-école dans la plateforme.
            </p>
          </div>
          <Button link="/schools" variant="secondary" size="sm">
            Retour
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
              placeholder="Auto Ecole Govo"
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
              placeholder="123 456 789 00012"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.num_siret ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.num_siret && <p className="text-xs text-red-500">{errors.num_siret.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">
              Email (À ajouter plus tard)
            </label>
            <input
              id="email"
              type="email"
              placeholder="contact@ecole.fr"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-gray-50 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="phone">
              Téléphone (À ajouter plus tard)
            </label>
            <input
              id="phone"
              type="tel"
              placeholder="01 23 45 67 89"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-gray-50 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="adresse">
              Adresse
            </label>
            <input
              id="adresse"
              {...register("adresse")}
              type="text"
              placeholder="123 Rue de la Paix"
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
              placeholder="Paris"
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
              placeholder="75000"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.code_postal ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.code_postal && <p className="text-xs text-red-500">{errors.code_postal.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="plan">
              Plan
            </label>
            <select
              id="plan"
              {...register("plan_type")}
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.plan_type ? "border-red-500" : "border-gray-200"
              }`}
            >
              <option value="ENGAGEMENT">Engagement</option>
              <option value="SANS_ENGAGEMENT">Sans engagement</option>
              <option value="NEED_TO_CONTACT">Besoin de contact</option>
            </select>
            {errors.plan_type && <p className="text-xs text-red-500">{errors.plan_type.message}</p>}
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-2 pt-2">
            <Button 
              type="submit" 
              variant="primary" 
              size="md" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Création en cours..." : "Enregistrer"}
            </Button>
            <Button link="/schools" variant="secondary" size="md">
              Annuler
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}