"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import { Search, Download, Eye } from "lucide-react";
import { useState } from "react";

interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  entity: string;
  entityId: string;
  ipAddress: string;
  status: "success" | "error" | "warning";
  details?: string;
}

const statusColors: Record<string, string> = {
  success: "bg-green-100 text-green-800",
  error: "bg-red-100 text-red-800",
  warning: "bg-yellow-100 text-yellow-800",
};

const actionIcons: Record<string, string> = {
  create: "➕",
  update: "✏️",
  delete: "🗑️",
  login: "🔐",
  logout: "🚪",
  export: "📥",
  import: "📤",
};

export default function AdminLogsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  // Mock data - replace with actual API call
  const logs: ActivityLog[] = [
    {
      id: "1",
      timestamp: "2025-01-15 10:30:25",
      user: "Jean Dupont",
      action: "create",
      entity: "School",
      entityId: "school-123",
      ipAddress: "192.168.1.1",
      status: "success",
      details: "Création de l'école 'Govo Ermont'",
    },
    {
      id: "2",
      timestamp: "2025-01-15 09:15:10",
      user: "Marie Martin",
      action: "update",
      entity: "User",
      entityId: "user-456",
      ipAddress: "192.168.1.2",
      status: "success",
      details: "Mise à jour du profil utilisateur",
    },
    {
      id: "3",
      timestamp: "2025-01-15 08:45:30",
      user: "Pierre Bernard",
      action: "delete",
      entity: "Payment",
      entityId: "payment-789",
      ipAddress: "192.168.1.3",
      status: "error",
      details: "Échec de la suppression du paiement",
    },
    {
      id: "4",
      timestamp: "2025-01-14 16:20:15",
      user: "Sophie Laurent",
      action: "login",
      entity: "Auth",
      entityId: "auth-101",
      ipAddress: "192.168.1.4",
      status: "success",
    },
    {
      id: "5",
      timestamp: "2025-01-14 14:10:05",
      user: "Jean Dupont",
      action: "export",
      entity: "Leads",
      entityId: "export-202",
      ipAddress: "192.168.1.1",
      status: "success",
      details: "Export CSV des leads",
    },
  ];

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entity.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      selectedFilter === "all" || log.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const handleExport = () => {
    // Implement CSV/PDF export
    console.log("Exporting logs...");
  };

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Journaux d'Activité"
          subtitle="Historique complet des actions sur la plateforme"
        />
        <Button
          icon={<Download size={16} />}
          variant="secondary"
          size="md"
          onClick={handleExport}
        >
          Exporter les Logs
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher dans les logs..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-2">
          {[
            { key: "all", label: "Tous" },
            { key: "success", label: "Succès" },
            { key: "error", label: "Erreurs" },
            { key: "warning", label: "Avertissements" },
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
      </div>

      {/* Logs Table */}
      <Table>
        <Table.Head>
          <Table.HeadCell>Date/Heure</Table.HeadCell>
          <Table.HeadCell>Utilisateur</Table.HeadCell>
          <Table.HeadCell>Action</Table.HeadCell>
          <Table.HeadCell>Entité</Table.HeadCell>
          <Table.HeadCell>Statut</Table.HeadCell>
          <Table.HeadCell>Adresse IP</Table.HeadCell>
          <Table.HeadCell>Actions</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {filteredLogs.length === 0 ? (
            <Table.Row>
              <Table.Cell className="text-center py-8 text-gray-500">
                Aucun log trouvé
              </Table.Cell>
            </Table.Row>
          ) : (
            filteredLogs.map((log) => (
              <Table.Row key={log.id} id={log.id}>
                <Table.Cell className="font-mono text-xs">
                  {log.timestamp}
                </Table.Cell>
                <Table.Cell>{log.user}</Table.Cell>
                <Table.Cell>
                  <div className="flex items-center gap-2">
                    <span>{actionIcons[log.action] || "📝"}</span>
                    <span className="capitalize">{log.action}</span>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <span className="px-2 py-1 text-xs font-medium rounded bg-gray-100 text-gray-700">
                    {log.entity}
                  </span>
                </Table.Cell>
                <Table.Cell>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      statusColors[log.status]
                    }`}
                  >
                    {log.status === "success"
                      ? "Succès"
                      : log.status === "error"
                      ? "Erreur"
                      : "Avertissement"}
                  </span>
                </Table.Cell>
                <Table.Cell className="font-mono text-xs">
                  {log.ipAddress}
                </Table.Cell>
                <Table.Cell>
                  {log.details && (
                    <Button
                      icon={<Eye size={16} />}
                      size="sm"
                      variant="ghost"
                      title={log.details}
                    >
                      Détails
                    </Button>
                  )}
                </Table.Cell>
              </Table.Row>
            ))
          )}
        </Table.Body>
      </Table>
    </section>
  );
}
