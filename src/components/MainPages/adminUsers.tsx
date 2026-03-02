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
} from "lucide-react";
import { useState } from "react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "admin" | "moderator" | "viewer";
  status: "active" | "inactive" | "suspended";
  lastLogin: string;
  createdAt: string;
}

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  admin: "Administrateur",
  moderator: "Modérateur",
  viewer: "Observateur",
};

const roleColors: Record<string, string> = {
  SUPER_ADMIN: "bg-purple-100 text-purple-800",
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
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Mock data - replace with actual API call
  const users: AdminUser[] = [
    {
      id: "1",
      name: "Jean Dupont",
      email: "jean.dupont@glitz.fr",
      role: "SUPER_ADMIN",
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
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExport = () => {
    // Implement CSV/PDF export
    console.log("Exporting users...");
  };

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Gestion des Utilisateurs"
          subtitle="Gérez les utilisateurs et leurs permissions"
        />
        <div className="flex gap-2">
          <Button icon={<Plus size={16} />} variant="primary" size="md">
            Ajouter un Utilisateur
          </Button>
          <Button
            icon={<Download size={16} />}
            variant="secondary"
            size="md"
            onClick={handleExport}
          >
            Exporter
          </Button>
        </div>
      </div>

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
          />
        </div>
      </div>

      {/* Users Table */}
      <Table
        enableSelection={true}
        selectedItems={selectedUsers}
        onSelectedItemsChange={setSelectedUsers}
        groupActionsbutton={
          <Button variant="danger" size="sm" icon={<Trash size={16} />}>
            Supprimer ({selectedUsers.length})
          </Button>
        }
      >
        <Table.Head>
          <Table.HeadCell>Nom</Table.HeadCell>
          <Table.HeadCell>Email</Table.HeadCell>
          <Table.HeadCell>Rôle</Table.HeadCell>
          <Table.HeadCell>Statut</Table.HeadCell>
          <Table.HeadCell>Dernière Connexion</Table.HeadCell>
          <Table.HeadCell>Créé le</Table.HeadCell>
          <Table.HeadCell>Actions</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {filteredUsers.length === 0 ? (
            <Table.Row>
              <Table.Cell className="text-center py-8 text-gray-500">
                Aucun utilisateur trouvé
              </Table.Cell>
            </Table.Row>
          ) : (
            filteredUsers.map((user) => (
              <Table.Row key={user.id} id={user.id}>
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
                      roleColors[user.role]
                    }`}
                  >
                    {roleLabels[user.role]}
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
                <Table.Cell>{user.lastLogin}</Table.Cell>
                <Table.Cell>{user.createdAt}</Table.Cell>
                <Table.Cell>
                  <div className="flex gap-2">
                    <Button
                      icon={<Edit size={16} />}
                      size="sm"
                      variant="ghost"
                      title="Modifier"
                    >
                      Modifier
                    </Button>
                    <Button
                      icon={<Trash size={16} />}
                      size="sm"
                      variant="danger"
                      title="Supprimer"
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
