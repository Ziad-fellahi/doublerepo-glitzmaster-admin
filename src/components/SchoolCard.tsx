"use client";

import Image from "next/image";
import Button from "./Button";
import {
  Eye,
  Edit,
  Lock,
  MailIcon,
  Users,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  Globe,
  TrendingUp,
} from "lucide-react";
import ActionGroupButton from "./ButtonGroups";

interface School {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  status: "active" | "inactive" | "suspended";
  students: number;
  payments: number;
  revenue: number;
  region: string;
  createdAt: string;
}

interface SchoolCardProps {
  school?: School;
}

const statusColors: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  active: { bg: "bg-green-100", text: "text-green-800", label: "Actif" },
  inactive: { bg: "bg-gray-100", text: "text-gray-800", label: "Inactif" },
  suspended: { bg: "bg-red-100", text: "text-red-800", label: "Suspendu" },
};

export default function SchoolCard({ school }: SchoolCardProps) {
  // Default data if no school prop provided (for backward compatibility)
  const schoolData: School = school || {
    id: 1,
    name: "Govo Ermont",
    address: "123 Rue de la Paix, 75000 Paris",
    phone: "01 23 45 67 89",
    email: "info@govoermont.fr",
    website: "https://govoermont.fr",
    status: "active",
    students: 50,
    payments: 120,
    revenue: 15000,
    region: "Île-de-France",
    createdAt: "2024-01-15",
  };

  const status = statusColors[schoolData.status] || statusColors.active;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 lg:p-6 hover:shadow-md transition-all duration-200">
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <Image
          src="/placeHolders/school.svg"
          alt={schoolData.name}
          width={80}
          height={80}
          className="rounded-lg flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {schoolData.name}
            </h3>
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full ${status.bg} ${status.text} whitespace-nowrap`}
            >
              {status.label}
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500 mb-1">
            <MapPin size={14} />
            <span className="truncate">{schoolData.region}</span>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Phone size={14} className="text-gray-400 flex-shrink-0" />
          <span className="text-gray-700 truncate">{schoolData.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Mail size={14} className="text-gray-400 flex-shrink-0" />
          <span className="text-gray-700 truncate">{schoolData.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm md:col-span-2">
          <Globe size={14} className="text-gray-400 flex-shrink-0" />
          <a
            href={schoolData.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 hover:text-indigo-700 truncate"
          >
            {schoolData.website}
          </a>
        </div>
        <div className="flex items-center gap-2 text-sm md:col-span-2">
          <MapPin size={14} className="text-gray-400 flex-shrink-0" />
          <span className="text-gray-700 truncate">{schoolData.address}</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
            <Users size={14} />
            <span className="text-xs">Étudiants</span>
          </div>
          <p className="text-lg font-semibold text-gray-900">
            {schoolData.students}
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
            <CreditCard size={14} />
            <span className="text-xs">Paiements</span>
          </div>
          <p className="text-lg font-semibold text-gray-900">
            {schoolData.payments}
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
            <TrendingUp size={14} />
            <span className="text-xs">Revenus</span>
          </div>
          <p className="text-lg font-semibold text-gray-900">
            €{schoolData.revenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
        <Button
          size="sm"
          icon={<Eye size={16} />}
          className="flex-1 min-w-[100px]"
          link={`/school/${schoolData.id}`}
        >
          Voir
        </Button>
        <Button
          size="sm"
          icon={<Edit size={16} />}
          variant="secondary"
          className="flex-1 min-w-[100px]"
        >
          Modifier
        </Button>
        <ActionGroupButton
          actions={[
            {
              label: "Générer le access",
              variant: "success",
              icon: <MailIcon size={16} />,
              onClick: () => {
                console.log("Générer le QR Code");
              },
            },
            {
              label: "Bloquer",
              icon: <Lock size={16} />,
              onClick: () => {
                console.log("Bloquer");
              },
              variant: "danger",
            },
          ]}
        />
      </div>
    </div>
  );
}
