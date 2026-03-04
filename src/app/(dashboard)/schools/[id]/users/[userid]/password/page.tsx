"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/Button";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Cookies from "js-cookie";
import { API_BASE_URL } from "@/services/api";

const formSchema = z.object({
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  confirmPassword: z.string().min(6, "La confirmation est requise"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

type FormValues = z.infer<typeof formSchema>;

export default function ChangePasswordPage() {
  const router = useRouter();
  const params = useParams();
  
  const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const userId = Array.isArray(params?.userid) ? params.userid[0] : params?.userid;

  const [userName, setUserName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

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
          setUserName(`${userData.prenom} ${userData.nom}`);
        } else {
          toast.error("Erreur", { description: "Impossible de charger l'utilisateur." });
          router.push(`/schools/${schoolId}`);
        }
      } catch {
        toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [userId, schoolId, router]);

  const onSubmit = async (values: FormValues) => {
    const token = Cookies.get("token");

    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: values.password }),
      });

      if (response.ok) {
        toast.success("Mot de passe modifié avec succès! 🎉");
        // Redirect to schools page - stay connected
        setTimeout(() => {
          router.push(`/schools/${schoolId}`);
        }, 500);
      } else {
        const errorData = await response.json();
        toast.error("Erreur lors de la modification", {
          description: errorData.message || "Une erreur inattendue est survenue.",
        });
      }
    } catch {
      toast.error("Erreur réseau", { description: "Impossible de se connecter au serveur." });
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-500">Chargement...</p>
      </div>
    );
  }

  return (
    <section className="space-y-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-lg p-4 lg:p-6 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Changer le mot de passe</h1>
            <p className="text-sm text-gray-500">Modifier le mot de passe de {userName}</p>
          </div>
          <Button link={`/schools/${schoolId}`} variant="secondary" size="sm">
            Retour
          </Button>
        </div>

        <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit(onSubmit)}>
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="password">
              Nouveau mot de passe
            </label>
            <input
              id="password"
              {...register("password")}
              type="password"
              placeholder="••••••••"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.password ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="confirmPassword">
              Confirmer le mot de passe
            </label>
            <input
              id="confirmPassword"
              {...register("confirmPassword")}
              type="password"
              placeholder="••••••••"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.confirmPassword ? "border-red-500" : "border-gray-200"
              }`}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-gray-100 flex gap-2">
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? "Modification en cours..." : "Changer le mot de passe"}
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
