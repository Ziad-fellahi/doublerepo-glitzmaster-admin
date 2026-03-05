"use client";

import { useState, useEffect } from "react";
import { getLogs, ActivityLog } from "@/services/logsService";
import RecentActivityTable from "@/components/RecentActivityTable";

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getLogs();
        const uniqueById = Array.from(new Map(data.map((item) => [item._id, item])).values());
        setLogs(uniqueById);
      } catch (err) {
        setError("Erreur lors de la récupération des logs");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
  }, []);

  return (
    <div className="w-full min-h-screen bg-white p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Journaux d'Activité</h1>
        <p className="text-gray-600">Historique complet de toutes les actions effectuées sur la plateforme</p>
      </div>

      <RecentActivityTable
        logs={logs}
        isLoading={isLoading}
        error={error}
        showAuthor
        emptyText="Aucun log disponible pour le moment"
      />

      
    </div>
  );
}