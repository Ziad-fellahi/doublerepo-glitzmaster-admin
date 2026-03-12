"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import {
  Trash,
  User,
  Shield,
  Plus,
  Search,
  Download,
  X,
} from "lucide-react";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  getAdminUsers,
  deleteAdminUser,
  getAdminUsersStats,
  type AdminUsersStats,
  type AdminUser,
} from "@/services/adminUsers";
import { getUserRoleFromToken } from "@/lib/tokenUtils";
import UserStatsGrid from "@/components/UserStatsGrid";

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  OWNER: "Propriétaire",
  admin: "Administrateur",
  moderator: "Modérateur",
  viewer: "Observateur",
};

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  unpaid: "bg-red-100 text-red-800",
  pending: "bg-gray-100 text-gray-800",
};

const normalizeComputedStatus = (
  status?: string,
): "active" | "unpaid" | "pending" => {
  const normalized = String(status || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (["actif", "active"].includes(normalized)) return "active";
  if (["impaye", "unpaid"].includes(normalized)) return "unpaid";
  if (["en attente", "en_attente", "pending"].includes(normalized)) return "pending";

  return "pending";
};

// Function to format ISO date to YYYY-MM-DD HH:mm:ss
const formatDate = (dateString: string | undefined): string => {
  if (!dateString || dateString === "Inconnue" || dateString === "N/A") return "-";
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "-";
  }
};

const splitName = (fullName?: string) => {
  const normalized = (fullName || "").trim();
  if (!normalized) {
    return { prenom: "-", nom: "-" };
  }

  const parts = normalized.split(" ").filter(Boolean);
  const prenom = parts[0] || "-";
  const nom = parts.slice(1).join(" ") || "-";

  return { prenom, nom };
};

const getRoleIconConfig = (role?: string) => {
  const normalizedRole = String(role || "")
    .trim()
    .toUpperCase();

  const isAdminRole =
    normalizedRole === "ADMIN" ||
    normalizedRole === "ROLE_ADMIN" ||
    normalizedRole.includes("ADMIN");

  if (isAdminRole) {
    return {
      Icon: Shield,
      className: "bg-orange-100 text-orange-700",
    };
  }

  if (normalizedRole === "OWNER") {
    return {
      Icon: User,
      className: "bg-purple-100 text-purple-700",
    };
  }

  if (normalizedRole === "SUPER_ADMIN") {
    return {
      Icon: User,
      className: "bg-purple-100 text-purple-700",
    };
  }

  return {
    Icon: User,
    className: "bg-gray-100 text-gray-600",
  };
};

const normalizeRoleFilter = (role?: string): "ADMIN" | "OWNER" | null => {
  const normalizedRole = String(role || "")
    .trim()
    .toUpperCase();

  if (
    normalizedRole === "ADMIN" ||
    normalizedRole === "ROLE_ADMIN" ||
    normalizedRole === "SUPER_ADMIN" ||
    normalizedRole.includes("ADMIN")
  ) {
    return "ADMIN";
  }

  if (normalizedRole === "OWNER") {
    return "OWNER";
  }

  return null;
};

type RoleFilter = "ADMIN" | "OWNER" | null;

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<AdminUsersStats>({
    totalUsers: 0,
    ownerCount: 0,
    adminCount: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<RoleFilter>(null);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isDeletingMultiple, setIsDeletingMultiple] = useState(false);

  // Charger les utilisateurs au montage du composant
  useEffect(() => {
    const role = getUserRoleFromToken();
    setUserRole(role);

    if (role !== "SUPER_ADMIN") {
      router.push("/");
      return;
    }
  }, [router]);

  // Charge les utilisateurs avec le service typé pour centraliser la logique API.
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const nextUsers = await getAdminUsers();
      const sanitizedUsers = nextUsers.map((user) => ({
        ...user,
        status: normalizeComputedStatus(user.status),
      }));
      setUsers(sanitizedUsers);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erreur inconnue lors du chargement des utilisateurs";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const nextStats = await getAdminUsersStats();
      setStats(nextStats);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Charger les utilisateurs au montage du composant
  useEffect(() => {
    if (userRole === "SUPER_ADMIN") {
      fetchUsers();
      fetchUserStats();
    }
  }, [userRole, fetchUsers, fetchUserStats]);

  const normalizedSearchQuery = useMemo(
    () => searchQuery.trim().toLowerCase(),
    [searchQuery],
  );

  // Mémoïsation pour éviter de recalculer le filtrage à chaque rendu non lié.
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name?.toLowerCase().includes(normalizedSearchQuery) ||
        user.email?.toLowerCase().includes(normalizedSearchQuery);

      const matchesRole = !filterRole || normalizeRoleFilter(user.role) === filterRole;

      return matchesSearch && matchesRole;
    });
  }, [users, normalizedSearchQuery, filterRole]);

  const handleDeleteMultiple = useCallback(async () => {
    if (selectedUsers.length === 0) {
      setError("Aucun utilisateur sélectionné");
      return;
    }

    if (
      confirm(
        `Êtes-vous sûr de vouloir supprimer ${selectedUsers.length} utilisateur(s) ?"`
      )
    ) {
      try {
        setIsDeletingMultiple(true);
        setError(null);
        const deletionResults = await Promise.allSettled(
          selectedUsers.map((userId) => deleteAdminUser(userId)),
        );

        const errors = deletionResults
          .map((result, index) => ({ result, userId: selectedUsers[index] }))
          .filter((item) => item.result.status === "rejected")
          .map((item) => `Échec suppression ID ${item.userId}`);

        if (errors.length > 0) {
          setError(`Certaines suppressions ont échoué: ${errors.join(", ")}`);
        }

        // Mise à jour optimiste
        setUsers((prevUsers) =>
          prevUsers.filter((u) => !selectedUsers.includes(u.id))
        );
        setSelectedUsers([]);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erreur lors de la suppression multiple";
        setError(errorMessage);
        // Recharger les données en cas d'erreur
        await fetchUsers();
      } finally {
        setIsDeletingMultiple(false);
      }
    }
  }, [selectedUsers, fetchUsers]);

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
          : user.status === "unpaid"
          ? "Impayé"
          : "En Attente",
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
                : user.status === "unpaid"
                ? "Impayé"
                : "En Attente"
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

  // Protection de rendu - Afficher un écran de chargement pendant la vérification
  if (userRole === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500 font-medium">Vérification des permissions...</p>
        </div>
      </div>
    );
  }

  if (userRole !== "SUPER_ADMIN") {
    return null; // Le useEffect redirige déjà
  }

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Gestion des Utilisateurs"
          subtitle="Recherchez et filtrez les comptes, puis gerez role, statut, creation, edition et details"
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
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs font-bold">!</div>
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">Erreur</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="flex-shrink-0 text-red-400 hover:text-red-600 transition"
            aria-label="Fermer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <UserStatsGrid
        stats={stats}
        isLoading={statsLoading}
        activeRoleFilter={filterRole}
        onRoleFilterChange={setFilterRole}
      />

      {/* Search Bar after Summary */}
      <div className="mt-6 flex gap-2">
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
            disabled={loading || isDeletingMultiple || selectedUsers.length === 0}
          >
            {isDeletingMultiple ? "Suppression..." : `Supprimer (${selectedUsers.length})`}
          </Button>
        }
      >
        <Table.Head>
          <Table.HeadCell>Prénom</Table.HeadCell>
          <Table.HeadCell>Nom</Table.HeadCell>
          <Table.HeadCell>Email</Table.HeadCell>
          <Table.HeadCell>Statut</Table.HeadCell>
          {/* <Table.HeadCell>Dernière Connexion</Table.HeadCell> */}
          <Table.HeadCell>Créé le</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {loading ? (
            <Table.Row key="loading">
              <Table.Cell className="text-center py-12">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                  <p className="text-sm text-gray-500 font-medium">Chargement des utilisateurs...</p>
                </div>
              </Table.Cell>
            </Table.Row>
          ) : filteredUsers.length === 0 ? (
            <Table.Row key="empty">
              <Table.Cell className="text-center py-12">
                <div className="flex flex-col items-center gap-2">
                  <User size={40} className="text-gray-300" />
                  <p className="text-sm text-gray-500 font-medium">
                    {searchQuery ? "Aucun utilisateur trouvé pour cette recherche" : "Aucun utilisateur trouvé"}
                  </p>
                </div>
              </Table.Cell>
            </Table.Row>
          ) : (
            filteredUsers.map((user, index) => {
              const { prenom, nom } = splitName(user.name);
              const { Icon, className } = getRoleIconConfig(user.role);

              return (
              <Table.Row 
                key={user.id || `user-${index}`}
                id={user.id}
                className="cursor-pointer hover:bg-indigo-50/40 transition-colors duration-200"
                onClick={() => router.push(`/admin/users/${user.id}`)}
              >
                <Table.Cell>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${className}`}>
                      <Icon size={14} />
                    </span>
                    <span className="font-medium">{prenom}</span>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <span className="font-medium">{nom}</span>
                </Table.Cell>
                <Table.Cell>{user.email}</Table.Cell>
                <Table.Cell>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      statusColors[user.status]
                    }`}
                  >
                    {user.status === "active"
                      ? "Actif"
                      : user.status === "unpaid"
                      ? "Impayé"
                      : "En Attente"}
                  </span>
                </Table.Cell>
                {/* <Table.Cell>{user.lastLogin}</Table.Cell> */}
                <Table.Cell>{formatDate(user.createdAt)}</Table.Cell>
              </Table.Row>
              );
            })
          )}
        </Table.Body>
      </Table>
    </section>
  );
}
