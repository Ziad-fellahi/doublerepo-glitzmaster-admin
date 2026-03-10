"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import {
  Edit,
  Trash,
  User,
  Shield,
  Plus,
  Search,
  Download,
  X,
  Settings,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  getAdminUsers,
  deleteAdminUser,
  getAdminUsersStats,
  type AdminUsersStats,
  type AdminUser,
} from "@/services/adminUsers";
import { getCleanToken, getUserRoleFromToken } from "@/lib/tokenUtils";
import UserStatsGrid from "@/components/UserStatsGrid";

// Configuration de l'API avec fallback sécurisé
const getApiUrl = (): string => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    console.error('⚠️ NEXT_PUBLIC_API_URL non définie dans .env');
    return '';
  }
  // Nettoyage : supprimer les slashes en trop à la fin
  return apiUrl.replace(/\/+$/, '');
};

const API_BASE_URL = getApiUrl();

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
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [openMenuUserId, setOpenMenuUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isDeletingMultiple, setIsDeletingMultiple] = useState(false);

  // Charger les utilisateurs au montage du composant
  useEffect(() => {
    const role = getUserRoleFromToken();
    setUserRole(role);

    if (role !== "SUPER_ADMIN") {
      console.warn("Accès refusé - Redirection vers la page d'accueil");
      router.push("/");
      return;
    }
  }, [router]);

  // Fetch des utilisateurs depuis l'API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      // Garde : Vérifier que l'URL API est configurée
      if (!API_BASE_URL) {
        setError("Configuration API manquante. Veuillez définir NEXT_PUBLIC_API_URL dans .env");
        setLoading(false);
        return;
      }

      const cleanToken = getCleanToken();

      if (!cleanToken) {
        throw new Error("Token d'authentification non trouvé");
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cleanToken}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        setError("Session expirée ou accès non autorisé. Veuillez vous reconnecter.");
        setTimeout(() => router.push("/login"), 2000);
        return;
      }

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      // Gestion de différents formats de réponse API
      let usersArray: any[] = [];

      if (Array.isArray(data)) {
        // Format direct: []
        usersArray = data;
      } else if (data && Array.isArray(data.users)) {
        // Format paginé: { users: [], total: number }
        usersArray = data.users;
      } else if (data && Array.isArray(data.data)) {
        // Format alternatif: { data: [], total: number }
        usersArray = data.data;
      } else {
        throw new Error("Format de données invalide reçu de l'API. Attendu: [] ou {users: []} ou {data: []}");
      }

      // Validation des données
      if (!Array.isArray(usersArray)) {
        throw new Error("Impossible d'extraire un tableau d'utilisateurs de la réponse API");
      }

      // Nettoyage et validation des données
      const sanitizedUsers = usersArray.map((user: any) => {
        // Construire le nom à partir de nom/prenom ou du champ name
        let fullName = user.name || "";
        
        // Si pas de name, construire à partir de nom et prenom
        if (!fullName && (user.nom || user.prenom)) {
          fullName = `${user.prenom || ""} ${user.nom || ""}`.trim();
        }
        
        // Fallback final
        if (!fullName) {
          fullName = "Non renseigné";
        }
        
        return {
          id: user._id || user.id,
          name: fullName,
          email: user.email || "Non renseigné",
          role: user.role || "viewer",
          status: normalizeComputedStatus(user.status),
          lastLogin: user.lastLogin ? new Date(user.lastLogin).toLocaleString("fr-FR") : "Jamais",
          createdAt: user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR") : "Inconnue",
          // Ne PAS inclure: token, password, __v, ou autres données sensibles
        };
      });

      setUsers(sanitizedUsers);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erreur inconnue lors du chargement des utilisateurs";
      setError(errorMessage);
      console.error("Erreur lors du chargement des utilisateurs:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      setStatsLoading(true);
      const nextStats = await getAdminUsersStats();
      setStats(nextStats);
    } finally {
      setStatsLoading(false);
    }
  };

  // Charger les utilisateurs au montage du composant
  useEffect(() => {
    if (userRole === "SUPER_ADMIN") {
      fetchUsers();
      fetchUserStats();
    }
  }, [userRole]);

  

  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (userId: string) => {
    if (!userId) {
      setError("ID utilisateur invalide");
      return;
    }

    if (confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      try {
        setIsDeleting(userId);
        setError(null);
        const cleanToken = getCleanToken();

        if (!cleanToken) {
          throw new Error("Token d'authentification non trouvé");
        }

        const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${cleanToken}`,
          },
        });

        if (response.status === 401 || response.status === 403) {
          throw new Error("Session expirée ou accès non autorisé");
        }

        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }

        // Mise à jour optimiste
        setUsers((prevUsers) => prevUsers.filter((u) => u.id !== userId));
        console.log("Utilisateur supprimé avec succès");
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erreur lors de la suppression";
        setError(errorMessage);
        console.error("Erreur lors de la suppression:", err);
        // Recharger les données en cas d'erreur
        await fetchUsers();
      } finally {
        setIsDeleting(null);
      }
    }
  };

  const handleDeleteMultiple = async () => {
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
        const cleanToken = getCleanToken();

        if (!cleanToken) {
          throw new Error("Token d'authentification non trouvé");
        }

        const errors: string[] = [];

        for (const userId of selectedUsers) {
          try {
            const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
              method: "DELETE",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${cleanToken}`,
              },
            });

            if (!response.ok) {
              errors.push(`Échec suppression ID ${userId}`);
            }
          } catch (err) {
            errors.push(`Erreur suppression ID ${userId}`);
          }
        }

        if (errors.length > 0) {
          setError(`Certaines suppressions ont échoué: ${errors.join(", ")}`);
        } else {
          console.log("Tous les utilisateurs ont été supprimés avec succès");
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
        console.error("Erreur lors de la suppression multiple:", err);
        // Recharger les données en cas d'erreur
        await fetchUsers();
      } finally {
        setIsDeletingMultiple(false);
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

      <UserStatsGrid stats={stats} isLoading={statsLoading} />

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
          <Table.HeadCell>Actions</Table.HeadCell>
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
            filteredUsers.map((user, index) => (
              (() => {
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
                );
              })()
            ))
          )}
        </Table.Body>
      </Table>
    </section>
  );
}
