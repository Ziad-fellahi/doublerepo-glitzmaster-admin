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
  Settings,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getAdminUsers,
  deleteAdminUser,
  type AdminUser,
} from "@/services/adminUsers";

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

// Function to format ISO date to YYYY-MM-DD HH:mm:ss
const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch {
    return dateString;
  }
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [openMenuUserId, setOpenMenuUserId] = useState<string | null>(null);

  // Charger les utilisateurs au montage du composant
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminUsers();
      setUsers(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erreur lors du chargement";
      setError(errorMessage);
      console.error("Erreur lors du chargement des utilisateurs:", err);
    } finally {
      setLoading(false);
    }
  };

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
      creeLe: formatDate(user.createdAt) || "",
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
            <td>${formatDate(user.createdAt) || ""}</td>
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
              <Table.Row 
                key={user.id || `user-${index}`}
                id={user.id}
                className="cursor-pointer hover:bg-indigo-50/40 transition-colors duration-200"
                onClick={() => router.push(`/admin/users/${user.id}`)}
              >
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
                <Table.Cell>{formatDate(user.createdAt)}</Table.Cell>
                <Table.Cell onClick={(e: React.MouseEvent<HTMLElement>) => e.stopPropagation()}>
                  <div className="relative">
                    <button
                      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                        e.stopPropagation();
                        setOpenMenuUserId(openMenuUserId === user.id ? null : user.id);
                      }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Gérer"
                      disabled={loading}
                    >
                      <Settings size={16} className={`transition-transform ${openMenuUserId === user.id ? 'rotate-180' : ''}`} />
                      Gérer
                    </button>

                    {openMenuUserId === user.id && (
                      <div className="absolute right-0 top-full mt-2 z-50 bg-white rounded-lg border border-gray-200 shadow-lg min-w-[150px]">
                        <button
                          onClick={(ev: React.MouseEvent<HTMLButtonElement>) => {
                            ev.stopPropagation();
                              router.push(`/admin/users/${user.id}/edit`);
                            setOpenMenuUserId(null);
                          }}
                          disabled={loading || !user.id}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700 border-b border-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Edit size={16} />
                          Modifier
                        </button>
                        <button
                          onClick={(ev: React.MouseEvent<HTMLButtonElement>) => {
                            ev.stopPropagation();
                            handleDelete(user.id);
                            setOpenMenuUserId(null);
                          }}
                          disabled={loading}
                          className="w-full text-left px-4 py-2.5 hover:bg-red-50 flex items-center gap-2 text-sm text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash size={16} />
                          Supprimer
                        </button>
                      </div>
                    )}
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
