"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import { Eye, Pencil, Copy, Phone, Search, Download } from "lucide-react";
import { useState } from "react";

export const STATUS_TRANSLATIONS: { [key: string]: string } = {
  NEW: "Nouveau",
  TO_BE_RECALLED: "À Rappeler",
  NO_RESPONSE: "Pas de Réponse",
  REGISTERED: "Inscrit",
  INTERESTED: "Intéressé",
};

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case "NEW":
      return "bg-blue-100 text-blue-800 ";
    case "TO_BE_RECALLED":
      return "bg-slate-100 text-slate-800 ";
    case "INTERESTED":
      return "bg-green-100 text-green-800 ";
    case "NO_RESPONSE":
      return "bg-red-100 text-red-800 ";
    case "REGISTERED":
      return "bg-green-100 text-green-800 ";
    default:
      return "bg-gray-100 text-gray-800 ";
  }
};

const StatusSelect = ({ lead }: { lead: { status: string } }) => {
  return (
    <div className="relative">
      <select
        value={lead.status}
        onChange={(e) => console.log(e.target.value)}
        className={`
          appearance-none cursor-pointer
          px-3 py-1 text-xs font-semibold rounded-full
          border-2 border-transparent hover:border-gray-300 
          transition-all duration-200
          focus:outline-none  text-center
          ${getStatusBadgeColor(lead.status)}
        `}
      >
        {Object.entries(STATUS_TRANSLATIONS).map(([key, label]) => (
          <option key={key} value={key} className="bg-white ">
            {label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default function LeadsPage() {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const handleExport = () => {
    // Implement CSV/PDF export
    console.log("Exporting leads...");
  };

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Liste des leads"
          subtitle="Recherchez et filtrez les leads, changez leur statut et lancez les actions note, appel, copie ou profil"
        />
        <Button icon={<Download size={16} />} variant="secondary" size="md" onClick={handleExport}>
          Exporter
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex-1 relative">
        <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher un lead..."
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {[
          { key: "all", label: "Tous" },
          { key: "NEW", label: "Nouveau" },
          { key: "TO_BE_RECALLED", label: "À Rappeler" },
          { key: "INTERESTED", label: "Intéressé" },
          { key: "NO_RESPONSE", label: "Pas de Réponse" },
          { key: "REGISTERED", label: "Déjà Inscrit" },
        ].map((filter) => (
          <Button
            key={filter.key}
            size="sm"
            onClick={() => setSelectedFilter(filter.key)}
            variant={selectedFilter === filter.key ? "primary" : "secondary"}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      <Table>
        <Table.Head>
          <Table.HeadCell>Date de création</Table.HeadCell>
          <Table.HeadCell>Nom</Table.HeadCell>
          <Table.HeadCell>Prénom</Table.HeadCell>

          <Table.HeadCell>Status</Table.HeadCell>
          <Table.HeadCell>Actions</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {[...Array(10)].map((_, index) => (
            <Table.Row key={index} className="hover:bg-emerald-50/30 transition-colors duration-200 cursor-pointer">
              <Table.Cell>2025-08-28</Table.Cell>
              <Table.Cell>Géne</Table.Cell>
              <Table.Cell>Gautier</Table.Cell>

              <Table.Cell>
                <StatusSelect lead={{ status: "NEW" }} />
              </Table.Cell>

              <Table.Cell className="flex flex-row gap-2">
                <Button
                  icon={<Pencil size={16} />}
                  title="Ajouter une note"
                  size="sm"
                />

                <Button
                  title="Copier l'email"
                  icon={<Copy size={16} />}
                  size="sm"
                />

                <Button
                  title="Appeler le numéro"
                  icon={<Phone size={16} />}
                  size="sm"
                />

                <Button
                  icon={<Eye size={16} />}
                  title="Voir le profil"
                  size="sm"
                />
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </section>
  );
}
