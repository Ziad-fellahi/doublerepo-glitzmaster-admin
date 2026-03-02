"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import {
  Edit,
  Trash,
  Shield,
  User,
  Plus,
  Search,
  Download,
  X,
} from "lucide-react";
import { useState } from "react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "OWNER";
  status: "active" | "inactive" | "suspended";
  lastLogin: string;
  createdAt: string;
}

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Administrateur",
  moderator: "Modérateur",
  viewer: "Observateur",
};

const roleColors: Record<string, string> = {
  super_admin: "bg-purple-100 text-purple-800",
  admin: "bg-indigo-100 text-indigo-800",
  moderator: "bg-blue-100 text-blue-800",
  viewer: "bg-gray-100 text-gray-800",
};

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  inactive: "bg-gray-100 text-gray-800",
  suspended: "bg-red-100 text-red-800",
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Mock data - replace with actual API call
  const users: AdminUser[] = [
    {
      id: "1",
      name: "Jean Dupont",
      email: "jean.dupont@glitz.fr",
      role: "super_admin",
      status: "active",
      lastLogin: "2025-01-15 10:30",
      createdAt: "2024-01-15",
    },
    {
      id: "2",
      name: "Marie Martin",
      email: "marie.martin@glitz.fr",
      role: "admin",
      status: "active",
      lastLogin: "2025-01-14 15:20",
      createdAt: "2024-02-20",
    },
    {
      id: "3",
      name: "Pierre Bernard",
      email: "pierre.bernard@glitz.fr",
      role: "moderator",
      status: "active",
      lastLogin: "2025-01-13 09:15",
      createdAt: "2024-03-10",
    },
    {
      id: "4",
      name: "Sophie Laurent",
      email: "sophie.laurent@glitz.fr",
      role: "viewer",
      status: "inactive",
      lastLogin: "2025-01-10 14:45",
      createdAt: "2024-04-05",
    },
  ];

  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (userId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      try {
        await deleteAdminUser(userId);
        setUsers((prevUsers) => prevUsers.filter((u) => u.id !== userId));
        // Optionnel: afficher un message de succès
        console.log("Utilisateur supprimé avec succès");
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erreur lors de la suppression";
        setError(errorMessage);
        console.error("Erreur lors de la suppression:", err);
      }
    }
  };

  const handleDeleteMultiple = async () => {
    if (
      confirm(
        `Êtes-vous sûr de vouloir supprimer ${selectedUsers.length} utilisateur(s) ?"`
      )
    ) {
      try {
        for (const userId of selectedUsers) {
          await deleteAdminUser(userId);
        }
        setUsers((prevUsers) =>
          prevUsers.filter((u) => !selectedUsers.includes(u.id))
        );
        setSelectedUsers([]);
        console.log("Utilisateurs supprimés avec succès");
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erreur lors de la suppression";
        setError(errorMessage);
        console.error("Erreur lors de la suppression:", err);
      }
    }
  };

  const openExportModal = () => {
    setIsExportModalOpen(true);
  };

  const closeExportModal = () => {
    setIsExportModalOpen(false);
  };

  const getExportFileDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  const exportUsersToCsv = () => {
    const rows = filteredUsers.map((user) => ({
      nom: user.name || "",
      email: user.email || "",
      role: roleLabels[user.role] || user.role || "Non défini",
      statut:
        user.status === "active"
          ? "Actif"
          : user.status === "inactive"
          ? "Inactif"
          : "Suspendu",
      // derniereConnexion: user.lastLogin || "",
      creeLe: user.createdAt || "",
    }));

    const headers = [
      "Nom",
      "Email",
      "Rôle",
      "Statut",
      // "Dernière connexion",
      "Créé le",
    ];

    const escapeCsvValue = (value: string) => `"${value.replace(/"/g, '""')}"`;

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        [
          escapeCsvValue(row.nom),
          escapeCsvValue(row.email),
          escapeCsvValue(row.role),
          escapeCsvValue(row.statut),
          // escapeCsvValue(row.derniereConnexion),
          escapeCsvValue(row.creeLe),
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `admin-users-${getExportFileDate()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportUsersToPdf = () => {
    const exportWindow = window.open("", "_blank");

    if (!exportWindow) {
      setError("Impossible d'ouvrir la fenêtre d'export PDF. Autorisez les pop-ups.");
      return;
    }

    const rowsHtml = filteredUsers
      .map(
        (user) => `
          <tr>
            <td>${user.name || ""}</td>
            <td>${user.email || ""}</td>
            <td>${roleLabels[user.role] || user.role || "Non défini"}</td>
            <td>${
              user.status === "active"
                ? "Actif"
                : user.status === "inactive"
                ? "Inactif"
                : "Suspendu"
            }</td>
            <!-- <td>${user.lastLogin || ""}</td> -->
            <td>${user.createdAt || ""}</td>
          </tr>
        `
      )
      .join("");

    exportWindow.document.write(`
      <html>
        <head>
          <title>Export Utilisateurs Administrateurs</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111827; }
            h1 { margin: 0 0 8px 0; font-size: 22px; }
            p { margin: 0 0 16px 0; color: #4B5563; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th, td { border: 1px solid #D1D5DB; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #F3F4F6; }
          </style>
        </head>
        <body>
          <h1>Liste des utilisateurs administrateurs</h1>
          <p>Export du ${new Date().toLocaleString("fr-FR")} • ${filteredUsers.length} utilisateur(s)</p>
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Statut</th>
                <!-- <th>Dernière connexion</th> -->
                <th>Créé le</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </body>
      </html>
    `);

    exportWindow.document.close();
    exportWindow.focus();
    exportWindow.print();
  };

  const handleExportChoice = (format: "csv" | "pdf") => {
    if (format === "csv") {
      exportUsersToCsv();
    } else {
      exportUsersToPdf();
    }

    closeExportModal();
  };

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Gestion des Utilisateurs"
          subtitle="Gérez les utilisateurs et leurs permissions"
        />
        <div className="flex gap-2">
          <Button 
            icon={<Plus size={16} />} 
            variant="primary" 
            size="md"
            onClick={() => router.push("/admin/users/new")}
          >
            Ajouter un Utilisateur
          </Button>
          <Button
            icon={<Download size={16} />}
            variant="secondary"
            size="md"
            onClick={openExportModal}
          >
            Exporter
          </Button>
        </div>
      </div>

      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Exporter les utilisateurs</h3>
                <p className="mt-1 text-sm text-gray-600">
                  Choisissez le format d'export souhaité.
                </p>
              </div>
              <button
                type="button"
                onClick={closeExportModal}
                className="rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => handleExportChoice("csv")}
                className="w-full"
              >
                Exporter en CSV
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => handleExportChoice("pdf")}
                className="w-full"
              >
                Exporter en PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">
          Erreur: {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={loading}
          />
        </div>
      </div>

      {/* Users Table */}
      <Table
        enableSelection={true}
        selectedItems={selectedUsers}
        onSelectedItemsChange={setSelectedUsers}
        groupActionsbutton={
          <Button
            variant="danger"
            size="sm"
            icon={<Trash size={16} />}
            onClick={handleDeleteMultiple}
            disabled={loading}
          >
            Supprimer ({selectedUsers.length})
          </Button>
        }
      >
        <Table.Head>
          <Table.HeadCell>Nom</Table.HeadCell>
          <Table.HeadCell>Email</Table.HeadCell>
          <Table.HeadCell>Rôle</Table.HeadCell>
          <Table.HeadCell>Statut</Table.HeadCell>
          {/* <Table.HeadCell>Dernière Connexion</Table.HeadCell> */}
          <Table.HeadCell>Créé le</Table.HeadCell>
          <Table.HeadCell>Actions</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {loading ? (
            <Table.Row key="loading">
              <Table.Cell className="text-center py-8 text-gray-500">
                Chargement...
              </Table.Cell>
            </Table.Row>
          ) : filteredUsers.length === 0 ? (
            <Table.Row key="empty">
              <Table.Cell className="text-center py-8 text-gray-500">
                Aucun utilisateur trouvé
              </Table.Cell>
            </Table.Row>
          ) : (
            filteredUsers.map((user, index) => (
              <Table.Row key={user.id || `user-${index}`} id={user.id}>
                <Table.Cell>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                      {user.role === "SUPER_ADMIN" ? (
                        <Shield size={16} className="text-indigo-600" />
                      ) : (
                        <User size={16} className="text-indigo-600" />
                      )}
                    </div>
                    <span className="font-medium">{user.name}</span>
                  </div>
                </Table.Cell>
                <Table.Cell>{user.email}</Table.Cell>
                <Table.Cell>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      roleColors[user.role] || 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {roleLabels[user.role] || user.role || 'Non défini'}
                  </span>
                </Table.Cell>
                <Table.Cell>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      statusColors[user.status]
                    }`}
                  >
                    {user.status === "active"
                      ? "Actif"
                      : user.status === "inactive"
                      ? "Inactif"
                      : "Suspendu"}
                  </span>
                </Table.Cell>
                {/* <Table.Cell>{user.lastLogin}</Table.Cell> */}
                <Table.Cell>{user.createdAt}</Table.Cell>
                <Table.Cell>
                  <div className="flex gap-2">
                    <Button
                      icon={<Edit size={16} />}
                      size="sm"
                      variant="ghost"
                      title="Modifier"
                      link={user.id ? `/admin/users/${user.id}` : undefined}
                      disabled={loading || !user.id}
                    >
                      Modifier
                    </Button>
                    <Button
                      icon={<Trash size={16} />}
                      size="sm"
                      variant="danger"
                      title="Supprimer"
                      onClick={() => handleDelete(user.id)}
                      disabled={loading}
                    >
                      Supprimer
                    </Button>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))
          )}
        </Table.Body>
      </Table>
    </section>
  );
}
