"use client";
import Image from "next/image";
import Button from "@/components/Button";
import {
  Edit,
  Lock,
  MailIcon,
  CreditCard,
  Key,
  User,
  MapPin,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import Cookies from "js-cookie";
import UsersPage from "@/components/SchoolPages/users";
import PaymentsPage from "@/components/SchoolPages/payments";
import MapModalClient from "@/components/SchoolPages/MapModalClient";

interface TabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface School {
  _id: string;
  name: string;
  num_siret: string;
  adresse: string;
  ville: string;
  code_postal: string;
  plan_type: "ENGAGEMENT" | "SANS_ENGAGEMENT" | "NEED_TO_CONTACT";
  payment_status: "ACTIF" | "EN_ATTENTE" | "BLOQUÉ";
  sepaMandate?: { // Rendu optionnel pour éviter les crashs
    rum: string | null;
    status: "PENDING" | "VALID" | "REVOKED";
  };
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

const planTypeLabels: Record<string, string> = {
  ENGAGEMENT: "Avec Engagement",
  SANS_ENGAGEMENT: "Sans Engagement",
  NEED_TO_CONTACT: "À Contacter",
};

const paymentStatusLabels: Record<string, string> = {
  ACTIF: "Actif",
  EN_ATTENTE: "En attente",
  BLOQUÉ: "Bloqué",
};

export default function SchoolPage() {
  const params = useParams();

const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [school, setSchool] = useState<School | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlockingLoading, setIsBlockingLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("paiements"); // Typo corrigée
  const [showMapModal, setShowMapModal] = useState(false);
  const [mapCoordinates, setMapCoordinates] = useState({ latitude: 0, longitude: 0 });
  const [isLoadingMap, setIsLoadingMap] = useState(false);

  const tabs: TabItem[] = [
    {
      id: "users",
      label: "Accès et Utilisateurs",
      icon: <Key />,
    },
    {
      id: "paiements",
      label: "Paiements",
      icon: <CreditCard />,
    },
  ];

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  const handleViewOnMap = async () => {
    const token = Cookies.get("token");

    if (!token) {
      toast.error("Non autorisé", { description: "Veuillez vous connecter." });
      return;
    }

    if (!schoolId) {
      toast.error("Erreur", { description: "Identifiant d'école manquant." });
      return;
    }

    setIsLoadingMap(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/schools/${schoolId}/location`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        toast.error("Erreur", { description: "Impossible de charger la localisation." });
        return;
      }

      const data = await response.json();
      setMapCoordinates({
        latitude: data.coordinates.latitude,
        longitude: data.coordinates.longitude,
      });
      setShowMapModal(true);
    } catch (error) {
      console.error("Erreur lors de la récupération de la localisation:", error);
      toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
    } finally {
      setIsLoadingMap(false);
    }
  };

  const handleBlockSchool = async () => {
    const token = Cookies.get("token");
    
    if (!token) {
      toast.error("Non autorisé", { description: "Veuillez vous connecter." });
      return;
    }

    if (!schoolId) {
      toast.error("Erreur", { description: "Identifiant d'école manquant." });
      return;
    }

    setIsBlockingLoading(true);

    try {
      // Déterminer si l'école est actuellement bloquée
      const isCurrentlyBlocked = school?.payment_status === "BLOQUÉ";
      const endpoint = isCurrentlyBlocked ? "unblock" : "block";
      const action = isCurrentlyBlocked ? "débloquée" : "bloquée";

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/schools/${schoolId}/${endpoint}`,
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
      setSchool(data.school);
      toast.success(`Succès`, { description: `École ${action} avec succès.` });
    } catch (error) {
      console.error("Erreur lors du blocage/déblocage:", error);
      toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
    } finally {
      setIsBlockingLoading(false);
    }
  };

  useEffect(() => {
    const fetchSchool = async () => {
      const token = Cookies.get("token");

      if (!token) {
        setIsLoading(false);
        toast.error("Non autorisé", { description: "Veuillez vous connecter." });
        return;
      }

      if (!schoolId) {
        setIsLoading(false);
        toast.error("Erreur", { description: "Identifiant d'école manquant." });
        return;
      }

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/schools/${schoolId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 404) {
            toast.error("Introuvable", { description: "École non trouvée." });
          } else {
            toast.error("Erreur", { description: "Impossible de charger l'école." });
          }
          return;
        }

        const data: School = await response.json();
        setSchool(data);
      } catch (error) {
        console.error("Erreur de fetch:", error);
        toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchool();
  }, [schoolId]);

  return (
    <main className="bg-white rounded-lg shadow-sm">
      <div className="p-4 flex flex-col lg:flex-row gap-4 items-start">
        <Image
          src="/placeHolders/school.svg"
          alt={school?.name || "Image de l'école"}
          width={250}
          height={250}
          className="rounded-md shadow-xs"
        />

        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          <div>
            <p className="text-gray-500">Nom de l&apos;école</p>
            <p className="font-semibold">{isLoading ? "..." : school?.name || "-"}</p>
          </div>

          <div>
            <p className="text-gray-500">Adresse</p>
            <p className="font-semibold">
              {isLoading
                ? "..."
                : school
                  ? `${school.adresse}, ${school.code_postal} ${school.ville}`
                  : "-"}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Type de plan</p>
            <p className="font-semibold">
              {isLoading ? "..." : school?.plan_type ? planTypeLabels[school.plan_type] : "-"}
            </p>
          </div>

          <div>
            <p className="text-gray-500">SIRET</p>
            <p className="font-semibold">{isLoading ? "..." : school?.num_siret || "-"}</p>
          </div>

          <div>
            <p className="text-gray-500">Mandat SEPA</p>
            <p className="font-semibold">
              {isLoading
                ? "..."
                : school?.sepaMandate?.status === "VALID"
                  ? "Valide"
                  : school?.sepaMandate?.status === "PENDING"
                    ? "En attente"
                    : school?.sepaMandate?.status === "REVOKED"
                      ? "Révoqué"
                      : "Non configuré"}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Statut</p>
            <p className="font-semibold">
              {isLoading ? "..." : school?.payment_status ? paymentStatusLabels[school.payment_status] : "-"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-wrap gap-2 items-center justify-start">
        <Button size="sm" icon={<Edit size={16} />} variant="primary" link={`/schools/${schoolId}/edit`}>
          Modifier
        </Button>
        <Button 
          size="sm" 
          icon={<Lock size={16} />} 
          variant={school?.payment_status === "BLOQUÉ" ? "success" : "danger"}
          onClick={handleBlockSchool}
          disabled={isBlockingLoading}
        >
          {isBlockingLoading ? "Chargement..." : school?.payment_status === "BLOQUÉ" ? "Débloquer" : "Bloquer"}
        </Button>
        <Button size="sm" icon={<MailIcon size={16} />} variant="success">
          Générer l&apos;accès
        </Button>
        <Button size="sm" icon={<User size={16} />} onClick={() => window.location.href = `/schools/${schoolId}/users/new`} variant="primary">
          Ajouter un utilisateur
        </Button>
        <Button size="sm" icon={<MapPin size={16} />} onClick={handleViewOnMap} disabled={isLoadingMap}>
          {isLoadingMap ? "Chargement..." : "Voir sur la carte"}
        </Button>
      </div>

      <div className="border-b border-gray-200 p-4 mt-4">
        <ul className="flex text-sm font-medium text-center overflow-y-auto">
          {tabs.map((tab) => (
            <li
              title={tab.label}
              aria-label={tab.label}
              role="button"
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`flex px-4 py-2 border-b-2 ${
                activeTab === tab.id
                  ? "bg-blue-50 text-blue-900 border-indigo-500"
                  : "border-transparent text-gray-500"
              } rounded-t-lg group whitespace-nowrap cursor-pointer`}
            >
              <span className="flex items-center justify-center w-5 h-5 mb-1 mr-2 text-lg text-indigo-500">
                {tab.icon}
              </span>
              {tab.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="p-4">
        {activeTab === "users" && <UsersPage />}
        {activeTab === "paiements" && <PaymentsPage />}
      </div>

      <MapModalClient
        isOpen={showMapModal}
        onClose={() => setShowMapModal(false)}
        schoolName={school?.name || ""}
        latitude={mapCoordinates.latitude}
        longitude={mapCoordinates.longitude}
        address={
          school
            ? `${school.adresse}, ${school.code_postal} ${school.ville}`
            : ""
        }
      />
    </main>
  );
}