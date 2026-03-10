"use client";

import { useState, useEffect } from "react";
import UserCard, { User } from "../UserCard";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useParams } from "next/navigation";

export default function UsersPage() {
  const params = useParams();
  const schoolId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const token = Cookies.get("token");

      if (!token || !schoolId) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/school/${schoolId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          toast.error("Erreur", { description: "Impossible de charger les utilisateurs." });
          return;
        }

        const data = await response.json();
        setUsers(data.users || []);
      } catch (error) {
        console.error("Erreur de fetch:", error);
        toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [schoolId]);

  if (isLoading) {
    return (
      <section className="bg-white rounded-lg space-y-2 pt-4 px-2">
        <div className="text-gray-500">Chargement des utilisateurs...</div>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-lg space-y-2 pt-4 px-2">
      {users.length === 0 ? (
        <div className="text-gray-500 text-sm">Aucun utilisateur trouvé</div>
      ) : (
        users.map((user) => (
          <UserCard key={user._id} user={user} schoolId={schoolId} />
        ))
      )}
    </section>
  );
}
