"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Cookies from "js-cookie";
import { API_BASE_URL } from "@/services/api";

// Schéma dynamique selon le choix (Nouveau vs Existant)
const formSchema = z.object({
  // Choix du mode
  isNewOwner: z.boolean(),

  // Infos École (Toujours requises)
  nom_auto_ecole: z.string().min(2, "Le nom de l'école est requis"),
  num_siret: z.string().length(14, "Le SIRET doit faire exactement 14 chiffres"),
  adresse: z.string().min(5, "Adresse requise"),
  code_postal: z.string().min(4, "Code postal requis"),
  ville: z.string().min(2, "Ville requise"),
  plan_type: z.enum(["SANS_ENGAGEMENT", "ANNUEL", "MENSUEL"]),

  // Infos Patron Existant
  existingOwnerId: z.string().optional(),

  // Infos Nouveau Patron
  nom: z.string().optional(),
  prenom: z.string().optional(),
  email: z.string().optional(),
  password: z.string().optional(),
  tel: z.string().optional(),
}).superRefine((data, ctx) => {
  // 🧠 Validation intelligente selon le choix
  if (!data.isNewOwner) {
    if (!data.existingOwnerId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Veuillez sélectionner un patron", path: ["existingOwnerId"] });
    }
  } else {
    if (!data.nom || data.nom.length < 2) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requis", path: ["nom"] });
    if (!data.prenom || data.prenom.length < 2) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requis", path: ["prenom"] });
    if (!data.email || !data.email.includes("@")) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Email invalide", path: ["email"] });
    if (!data.password || data.password.length < 6) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Min 6 caractères", path: ["password"] });
    if (!data.tel || data.tel.length < 8) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Numéro valide requis", path: ["tel"] });
  }
});

type FormValues = z.infer<typeof formSchema>;

type OwnerOption = {
  _id: string;
  nom?: string;
  prenom?: string;
  email?: string;
  role?: string;
};

export default function CreateSchoolAdminPage() {
  const router = useRouter();
  const [existingOwners, setExistingOwners] = useState<OwnerOption[]>([]);
  const [isLoadingOwners, setIsLoadingOwners] = useState(false);
  
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      isNewOwner: true, // Par défaut, on crée un nouveau patron
      plan_type: "SANS_ENGAGEMENT",
    }
  });

  const isNewOwner = watch("isNewOwner");

  // Récupérer la liste des patrons existants quand on décoche "Nouveau Patron"
  useEffect(() => {
    if (!isNewOwner && existingOwners.length === 0) {
      const fetchOwners = async () => {
        setIsLoadingOwners(true);
        const token = Cookies.get("token");
        try {
          const res = await fetch(`${API_BASE_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const payload = await res.json();

          if (!res.ok) {
            const errorMessage = payload?.message || payload?.error || `Erreur ${res.status}`;
            throw new Error(errorMessage);
          }

          const users = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.users)
              ? payload.users
              : Array.isArray(payload?.data)
                ? payload.data
                : [];

          if (!Array.isArray(users)) {
            throw new Error("Format de réponse invalide pour la liste des patrons.");
          }

          if (users.length === 0 && typeof payload === "string") {
            throw new Error(payload);
          }

          const owners = users.filter((u): u is OwnerOption => {
            if (!u || typeof u !== "object") return false;
            const role = (u as { role?: string }).role;
            return role === "OWNER" || role === "SUPER_ADMIN";
          });
          setExistingOwners(owners);
        } catch (err) {
          toast.error("Impossible de charger la liste des patrons.", {
            description: err instanceof Error ? err.message : "Erreur inconnue",
          });
        } finally {
          setIsLoadingOwners(false);
        }
      };
      fetchOwners();
    }
  }, [isNewOwner, existingOwners.length]);

  const onSubmit = async (values: FormValues) => {
    const token = Cookies.get("token");
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/schools`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(values), // On envoie toutes les données au backend
      });

      if (response.ok) {
        toast.success("Auto-école créée avec succès !");
        router.push("/schools"); 
      } else {
        const errorData = await response.json();
        toast.error("Erreur", { description: errorData.message || "Impossible de créer l'école." });
      }
    } catch (error) {
      toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
    }
  };

  return (
    <section className="space-y-6 max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
          Retour
        </button>
      </div>
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Créer une Auto-école</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* SECTION 1 : INFORMATIONS DE L'ÉCOLE (Identique à avant) */}
          <div>
            <h2 className="text-lg font-semibold text-indigo-700 mb-4">1. Informations de l'Auto-école</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Remplis ici tes champs nom_auto_ecole, num_siret, adresse, etc. exactement comme le message précédent */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Nom de l'auto-école</label>
                <input {...register("nom_auto_ecole")} type="text" className="w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500" />
                {errors.nom_auto_ecole && <p className="text-xs text-red-500">{errors.nom_auto_ecole.message}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Numéro SIRET</label>
                <input {...register("num_siret")} type="text" className="w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500" />
                {errors.num_siret && <p className="text-xs text-red-500">{errors.num_siret.message}</p>}
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="text-sm font-medium text-gray-700">Adresse</label>
                <input {...register("adresse")} type="text" className="w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Code Postal</label>
                <input {...register("code_postal")} type="text" className="w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Ville</label>
                <input {...register("ville")} type="text" className="w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </div>

          {/* SECTION 2 : CHOIX DU PATRON */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h2 className="text-lg font-semibold text-indigo-700 mb-4">2. Propriétaire de l'Auto-école</h2>
            
            {/* Toggle Buttons */}
            <div className="flex gap-4 mb-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={isNewOwner === true} onChange={() => setValue("isNewOwner", true)} className="w-4 h-4 text-indigo-600" />
                <span className="font-medium">Créer un nouveau patron</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={isNewOwner === false} onChange={() => setValue("isNewOwner", false)} className="w-4 h-4 text-indigo-600" />
                <span className="font-medium">Associer à un patron existant</span>
              </label>
            </div>

            {/* SI PATRON EXISTANT */}
            {!isNewOwner && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Sélectionner le patron</label>
                {isLoadingOwners ? (
                  <p className="text-sm text-gray-500">Chargement des patrons...</p>
                ) : (
                  <select {...register("existingOwnerId")} className="w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 bg-white">
                    <option value="">-- Choisissez un propriétaire --</option>
                    {existingOwners.map(owner => (
                      <option key={owner._id} value={owner._id}>
                        {owner.nom} {owner.prenom} ({owner.email})
                      </option>
                    ))}
                  </select>
                )}
                {errors.existingOwnerId && <p className="text-xs text-red-500">{errors.existingOwnerId.message}</p>}
              </div>
            )}

            {/* SI NOUVEAU PATRON */}
            {isNewOwner && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Nom</label>
                  <input {...register("nom")} type="text" className="w-full rounded-lg border px-3 py-2" />
                  {errors.nom && <p className="text-xs text-red-500">{errors.nom.message}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Prénom</label>
                  <input {...register("prenom")} type="text" className="w-full rounded-lg border px-3 py-2" />
                  {errors.prenom && <p className="text-xs text-red-500">{errors.prenom.message}</p>}
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700">Email (Connexion)</label>
                  <input {...register("email")} type="email" className="w-full rounded-lg border px-3 py-2" />
                  {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Mot de passe</label>
                  <input {...register("password")} type="password" className="w-full rounded-lg border px-3 py-2" />
                  {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Téléphone</label>
                  <input {...register("tel")} type="tel" className="w-full rounded-lg border px-3 py-2" />
                  {errors.tel && <p className="text-xs text-red-500">{errors.tel.message}</p>}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 flex gap-3">
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? "Création en cours..." : "Créer l'Auto-école"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}