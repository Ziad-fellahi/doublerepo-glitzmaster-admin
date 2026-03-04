"use client";
import { useState } from "react";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { API_BASE_URL } from "@/services/api";
import Button from "./Button";
import { Eye, Trash, Lock, Mail, ShieldAlert } from "lucide-react";

// Interface correspondant au schéma MongoDB User du backend
export interface User {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  tel?: string;
  role: "SUPER_ADMIN" | "OWNER";
  ownedSchools?: string[];
  createdAt?: string;
  updatedAt?: string;
}

interface UserCardProps {
  user?: User;
  schoolId?: string;
}

export default function UserCard({ user, schoolId }: UserCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  if (!user) return null;

  const targetSchoolId = schoolId || user.ownedSchools?.[0];
  const viewUrl = targetSchoolId
    ? `/schools/${targetSchoolId}/users/${user._id}`
    : "";
  const editUrl = targetSchoolId
    ? `/schools/${targetSchoolId}/users/${user._id}/edit`
    : "";

  const handleDelete = async () => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${user.prenom} ${user.nom} ?`)) {
      return;
    }

    setIsDeleting(true);
    const token = Cookies.get("token");

    if (!token) {
      toast.error("Erreur", { description: "Non authentifié" });
      setIsDeleting(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/${user._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        window.location.reload();
        toast.success("Utilisateur supprimé avec succès");
        
      } else {
        const errorData = await response.json();
        toast.error("Erreur", { description: errorData.message || "Impossible de supprimer l'utilisateur" });
      }
    } catch {
      toast.error("Erreur réseau", { description: "Impossible de se connecter au serveur" });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!editUrl) {
      return;
    }
    const passwordUrl = editUrl.replace('/edit', '/password');
    window.location.href = passwordUrl;
  };

  return (
    <div className="bg-gray-50 rounded-md p-4 shadow-xs flex flex-col lg:flex-row gap-4 lg:items-center justify-between border border-gray-100 hover:border-gray-200 transition-colors">
      
      {/* Informations Utilisateur */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-semibold text-gray-900">
            {user.prenom} {user.nom}
          </p>
          {/* Badge pour le rôle */}
          <span className="px-2 py-0.5 text-xs font-bold tracking-wider rounded-full bg-indigo-100 text-indigo-700 uppercase">
            {user.role}
          </span>
        </div>
        <p className="text-sm text-gray-500">{user.email}</p>
        {user.tel && <p className="text-sm text-gray-500">{user.tel}</p>}
      </div>

      {/* Actions (Boutons) */}
      {/* Ajout de flex-wrap pour que les boutons s'adaptent bien sur tablette */}
      <div className="flex flex-wrap lg:flex-nowrap gap-2">
        <Button
          onClick={() => {
            if (!viewUrl) {
              return;
            }
            window.location.href = viewUrl;
          }}
          size="sm"
          icon={<Eye size={16} />}
          variant="secondary"
          disabled={!viewUrl}
        >
          Voir
        </Button>
        
        <Button
          onClick={() => {
            if (!editUrl) {
              return;
            }
            window.location.href = editUrl;
          }}
          size="sm"
          icon={<Mail size={16} />}
          variant="primary"
          disabled={!editUrl}
        >
          Modifier
        </Button>
        <Button size="sm" icon={<Mail size={16} />} variant="success">
          Email
        </Button>
        <Button
          onClick={handleResetPassword}
          size="sm"
          icon={<Lock size={16} />}
          variant="secondary"
          disabled={isResettingPassword}
        >
          {isResettingPassword ? "Réset..." : "Mdp"}
        </Button>
        <Button size="sm" icon={<ShieldAlert size={16} />} variant="danger">
          Révoquer
        </Button>
        <Button
          onClick={handleDelete}
          size="sm"
          icon={<Trash size={16} />}
          variant="danger"
          disabled={isDeleting}
        >
          {isDeleting ? "Suppression..." : "Supprimer"}
        </Button>
      </div>
    </div>
  );
}
