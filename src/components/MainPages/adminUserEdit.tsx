"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TitleHeader from "../TitleHeader";
import Button from "../Button";
import {
  getAdminUserById,
  updateAdminUser,
  changeAdminUserRole,
  type AdminUser,
  type UpdateAdminUserPayload,
} from "@/services/adminUsers";

interface AdminUserEditPageProps {
  userId: string;
}

const roleOptions: Array<{ value: AdminUser["role"]; label: string }> = [
  { value: "SUPER_ADMIN", label: "Super Admin" },
  { value: "OWNER", label: "Propriétaire" },
];

const statusOptions: Array<{ value: AdminUser["status"]; label: string }> = [
  { value: "active", label: "Actif" },
  { value: "unpaid", label: "Impayé" },
  { value: "pending", label: "En Attente" },
];

export default function AdminUserEditPage({ userId }: AdminUserEditPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialUser, setInitialUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<UpdateAdminUserPayload>({
    prenom: "",
    nom: "",
    email: "",
    role: "OWNER",
    status: "active",
  });

  useEffect(() => {
    if (!userId) return;

    const loadUser = async () => {
      try {
        setLoading(true);
        setError(null);
        const user = await getAdminUserById(userId);
        setInitialUser(user);
        const nameParts = (user.name || "").split(" ");
        setForm({
          prenom: nameParts[0] || "",
          nom: nameParts.slice(1).join(" ") || "",
          email: user.email || "",
          role: user.role,
          status: user.status,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erreur de chargement";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [userId]);

  const handleChange = (
    field: keyof UpdateAdminUserPayload,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError(null);

      // Envoyer tous les champs modifiés
      const updatePayload: UpdateAdminUserPayload = {
        prenom: form.prenom,
        nom: form.nom,
        email: form.email,
      };

      // Ajouter le rôle seulement s'il a changé
      if (initialUser && form.role && form.role !== initialUser.role) {
        updatePayload.role = form.role;
      }

      console.log('🔄 Structure du payload AVANT envoi:', JSON.stringify(updatePayload, null, 2));
      console.log('🔴 Vérification: has field "name"?', 'name' in updatePayload);
      console.log('🟢 Vérification: has field "nom"?', 'nom' in updatePayload);
      console.log('🟢 Vérification: has field "prenom"?', 'prenom' in updatePayload);

      await updateAdminUser(userId, updatePayload);

      // NOTE: Le statut sera implémenté ultérieurement (TODO Backend)
      // if (initialUser && form.status && form.status !== initialUser.status) {
      //   await changeAdminUserStatus(userId, form.status);
      // }

      router.push("/admin/users");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur de mise a jour";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="p-6">
      <TitleHeader
        title="Modifier un administrateur"
          subtitle="Mettez a jour prenom, nom, email et role du compte puis enregistrez les changements"
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-sm text-gray-500">Chargement...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Prénom
                </label>
                <input
                  type="text"
                  value={form.prenom || ""}
                  onChange={(event) => handleChange("prenom", event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500"
                  disabled={saving}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Nom
                </label>
                <input
                  type="text"
                  value={form.nom || ""}
                  onChange={(event) => handleChange("nom", event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500"
                  disabled={saving}
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                value={form.email || ""}
                onChange={(event) => handleChange("email", event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500"
                disabled={saving}
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(event) => handleChange("role", event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500"
                  disabled={saving}
                >
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Statut{" "}
                  <span className="inline-block rounded bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-800">
                    À venir
                  </span>
                </label>
                <select
                  value={form.status}
                  disabled={true}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none bg-gray-50"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button link="/admin/users" variant="secondary">
                Annuler
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
