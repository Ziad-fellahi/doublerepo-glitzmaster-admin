"use client";

import Image from "next/image";
import Button from "./Button";
import {
  Eye,
  Edit,
  Lock,
  MailIcon,
  MapPin,
  Building2,
  FileText,
} from "lucide-react";
import ActionGroupButton from "./ButtonGroups";
import { useState } from "react";
import { toast } from "sonner";
import Cookies from "js-cookie";

interface School {
  _id: string;
  name: string;
  num_siret: string;
  adresse: string;
  ville: string;
  code_postal: string;
  plan_type: "ENGAGEMENT" | "SANS_ENGAGEMENT" | "NEED_TO_CONTACT";
  payment_status: "ACTIF" | "EN_ATTENTE" | "BLOQUÉ";
  sepaMandate: {
    rum: string | null;
    status: "PENDING" | "VALID" | "REVOKED";
  };
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

interface SchoolCardProps {
  school?: School;
  onBlockChange?: (schoolId: string, newStatus: string) => void;
}

const paymentStatusColors: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  ACTIF: { bg: "bg-green-100", text: "text-green-800", label: "Actif" },
  EN_ATTENTE: { bg: "bg-yellow-100", text: "text-yellow-800", label: "En Attente" },
  BLOQUÉ: { bg: "bg-red-100", text: "text-red-800", label: "Bloqué" },
};

const planTypeLabels: Record<string, string> = {
  ENGAGEMENT: "Avec Engagement",
  SANS_ENGAGEMENT: "Sans Engagement",
  NEED_TO_CONTACT: "À Contacter",
};

export default function SchoolCard({ school, onBlockChange }: SchoolCardProps) {
  const [isBlockingLoading, setIsBlockingLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(school?.payment_status || "EN_ATTENTE");

  if (!school) return null;

  const handleBlockSchool = async () => {
    const token = Cookies.get("token");
    
    if (!token) {
      toast.error("Non autorisé", { description: "Veuillez vous connecter." });
      return;
    }

    setIsBlockingLoading(true);

    try {
      const isCurrentlyBlocked = currentStatus === "BLOQUÉ";
      const endpoint = isCurrentlyBlocked ? "unblock" : "block";
      const action = isCurrentlyBlocked ? "débloquée" : "bloquée";

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/schools/${school._id}/${endpoint}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        toast.error("Erreur", { description: `Impossible de ${endpoint.toLowerCase()} l'école.` });
        return;
      }

      const data = await response.json();
      const newStatus = data.school.payment_status;
      setCurrentStatus(newStatus);
      
      if (onBlockChange) {
        onBlockChange(school._id, newStatus);
      }
      
      toast.success("Succès", { description: `École ${action} avec succès.` });
    } catch (error) {
      console.error("Erreur lors du blocage/déblocage:", error);
      toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
    } finally {
      setIsBlockingLoading(false);
    }
  };

  const paymentStatus = paymentStatusColors[currentStatus] || paymentStatusColors.EN_ATTENTE;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 lg:p-6 hover:shadow-md transition-all duration-200">
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <Image
          src="/placeHolders/school.svg"
          alt={school.name}
          width={80}
          height={80}
          className="rounded-lg shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {school.name}
            </h3>
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full ${paymentStatus.bg} ${paymentStatus.text} whitespace-nowrap`}
            >
              {paymentStatus.label}
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500 mb-1">
            <MapPin size={14} />
            <span className="truncate">{school.ville}</span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="grid grid-cols-1 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <MapPin size={14} className="text-gray-400 shrink-0" />
          <span className="text-gray-700 truncate">{school.adresse}, {school.code_postal} {school.ville}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <FileText size={14} className="text-gray-400 shrink-0" />
          <span className="text-gray-700 truncate">SIRET: {school.num_siret}</span>
        </div>
      </div>

      {/* Plan Info */}
      <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
            <Building2 size={14} />
            <span className="text-xs">Type de Plan</span>
          </div>
          <p className="text-sm font-semibold text-gray-900">
            {planTypeLabels[school.plan_type]}
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
            <FileText size={14} />
            <span className="text-xs">Mandat SEPA</span>
          </div>
          <p className="text-sm font-semibold text-gray-900">
            {school.sepaMandate.status === "VALID" ? "✓" : school.sepaMandate.status === "PENDING" ? "En attente" : "Non valide"}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
        <Button
          size="sm"
          icon={<Eye size={16} />}
          className="flex-1 min-w-25"
          link={`/schools/${school._id}`}
        >
          Voir
        </Button>
        <Button
          size="sm"
          icon={<Edit size={16} />}
          variant="secondary"
          className="flex-1 min-w-25"
          link={`/schools/${school._id}/edit`}
        >
          Modifier
        </Button>
        <ActionGroupButton
          actions={[
            {
              label: "Générer access",
              variant: "success",
              icon: <MailIcon size={16} />,
              onClick: () => {
                console.log("Générer access pour", school._id);
              },
            },
            {
              label: currentStatus === "BLOQUÉ" ? "Débloquer" : "Bloquer",
              icon: <Lock size={16} />,
              onClick: handleBlockSchool,
              variant: "danger",
              disabled: isBlockingLoading,
            },
          ]}
        />
      </div>
    </div>
  );
}
