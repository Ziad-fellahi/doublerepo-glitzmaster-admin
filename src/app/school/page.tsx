"use client";
import Image from "next/image";
import Button from "@/components/Button";
import Header from "@/components/Header";
import {
  Edit,
  Lock,
  MailIcon,
  CreditCard,
  Key,
  User,
  MapPin,
} from "lucide-react";
import { useState } from "react";
import UsersPage from "@/components/SchoolPages/users";
import PaymentsPage from "@/components/SchoolPages/payments";

interface TabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export default function SchoolPage() {
  const [activeTab, setActiveTab] = useState("paiments");
  const tabs: TabItem[] = [
    {
      id: "users",
      label: "Access et Utilisateurs",
      icon: <Key />,
    },
    {
      id: "paiments",
      label: "Paiements",
      icon: <CreditCard />,
    },
  ];

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <section>
      <Header />
      <main className="max-w-10/12 mx-auto p-2 bg-white">
        <div className="p-2 flex flex-col lg:flex-row gap-4 items-start ">
          <Image
            src="/placeHolders/school.svg"
            alt=""
            width={250}
            height={250}
            className="rounded-md shadow-xs"
          />

          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2 ">
            <div>
              <p className=" text-gray-500">Nom de l&apos;école</p>
              <p className="font-semibold">Govo Ermont</p>
            </div>

            <div>
              <p className=" text-gray-500">Adresse</p>
              <p className="font-semibold">123 Rue de la Paix, 75000 Paris</p>
            </div>

            <div>
              <p className=" text-gray-500">Téléphone</p>
              <p className="font-semibold">01 23 45 67 89</p>
            </div>

            <div>
              <p className=" text-gray-500">Contact Email</p>
              <p className="font-semibold">info@govoermont.fr</p>
            </div>

            <div>
              <p className=" text-gray-500">Site web</p>
              <p className="font-semibold">https://govoermont.fr</p>
            </div>

            <div>
              <p className=" text-gray-500">Status</p>
              <p className="font-semibold">Actif</p>
            </div>
          </div>
        </div>

        <div className="p-2 flex flex-col lg:flex-row gap-2 items-center justify-start ">
          <Button size="sm" icon={<Edit size={16} />} variant="primary">
            Modifier
          </Button>
          <Button size="sm" icon={<Lock size={16} />} variant="danger">
            Bloquer
          </Button>
          <Button size="sm" icon={<MailIcon size={16} />} variant="success">
            Générer le access
          </Button>
          <Button size="sm" icon={<User size={16} />}>
            Ajouter un utilisateur
          </Button>

          <Button size="sm" icon={<MapPin size={16} />}>
            Voir sur la carte
          </Button>
        </div>

        <div className="border-b border-gray-200 p-2 mt-8">
          <ul className="flex   text-sm font-medium text-center  overflow-y-auto ">
            {tabs.map((tab) => (
              <div
                title={tab.label}
                aria-label={tab.label}
                role="button"
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`flex px-4 py-2 border-b-2 ${
                  activeTab === tab.id
                    ? "bg-blue-50 text-blue-900  border-indigo  -500"
                    : "border-transparent text-gray-500"
                } rounded-t-lg group whitespace-nowrap cursor-pointer`}
              >
                <span className="flex items-center justify-center w-5 h-5 mb-1 mr-2 text-lg text-indigo-500 ">
                  {tab.icon}
                </span>
                {tab.label}
              </div>
            ))}
          </ul>
        </div>

        {activeTab === "users" && <UsersPage />}
        {activeTab === "paiments" && <PaymentsPage />}
      </main>
    </section>
  );
}
