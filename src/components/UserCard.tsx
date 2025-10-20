import Button from "./Button";
import { Edit, Eye, Trash, Lock, Mail } from "lucide-react";

export default function UserCard() {
  return (
    <div className="bg-gray-50 rounded-md p-4 shadow-xs flex flex-col lg:flex-row gap-2 lg:items-center justify-between">
      <div className="flex flex-col ">
        <p className="font-semibold">Suthaharan Kannan</p>
        <p className="text-gray-500">suthaharan@gmail.com</p>
      </div>

      <div className="flex lg:flex-row flex-col gap-2 ">
        <Button size="sm" icon={<Edit size={16} />}>
          Modifier
        </Button>
        <Button size="sm" icon={<Eye size={16} />}>
          Voir
        </Button>
        <Button size="sm" icon={<Lock size={16} />} variant="success">
          Réinitialiser le mot de passe
        </Button>
        <Button size="sm" icon={<Mail size={16} />} variant="success">
          Envoyer un email
        </Button>

        <Button size="sm" icon={<Trash size={16} />} variant="danger">
          Révoquer l&apos;access
        </Button>
        <Button size="sm" icon={<Trash size={16} />} variant="danger">
          Supprimer
        </Button>
      </div>
    </div>
  );
}
