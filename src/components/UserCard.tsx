import Button from "./Button";
import { Edit, Eye, Trash, Lock, Mail, ShieldAlert } from "lucide-react";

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
}

export default function UserCard({ user }: UserCardProps) {
  if (!user) return null;
  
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
        <Button size="sm" icon={<Eye size={16} />} variant="secondary">
          Voir
        </Button>
        
        <Button onClick={() => window.location.href = `/schools/${user.ownedSchools?.[0]}/users/${user._id}/edit`} size="sm" icon={<Mail size={16} />} variant="primary">
          Modifier
        </Button>
        <Button size="sm" icon={<Mail size={16} />} variant="success">
          Email
        </Button>
        <Button size="sm" icon={<Lock size={16} />} variant="secondary">
          Mdp
        </Button>
        <Button size="sm" icon={<ShieldAlert size={16} />} variant="danger">
          Révoquer
        </Button>
        <Button size="sm" icon={<Trash size={16} />} variant="danger">
          Supprimer
        </Button>
      </div>
    </div>
  );
}