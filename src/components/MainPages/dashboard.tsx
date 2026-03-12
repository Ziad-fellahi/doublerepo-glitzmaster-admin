"use client";

import TitleHeader from "../TitleHeader";
import { RotateCcw } from "lucide-react";
import Button from "../Button";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import RecentActivityTable from "@/components/RecentActivityTable";
import { getLogs, ActivityLog } from "@/services/logsService";
import StatistiquePage from "@/components/MainPages/statistique";

export default function DashboardPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);
  const [isLoadingActivity, setIsLoadingActivity] = useState(true);
  const [activityError, setActivityError] = useState<string | null>(null);

  const fetchRecentActivity = async (showLoader = false) => {
    if (showLoader) {
      setIsLoadingActivity(true);
    }

    const token = Cookies.get("token");
    if (!token) {
      if (showLoader) {
        setIsLoadingActivity(false);
      }
      return;
    }

    try {
      const logsData = await getLogs(5);
      setRecentActivity(Array.isArray(logsData) ? logsData : []);
      setActivityError(null);
    } catch (error) {
      console.error("Erreur lors du chargement des logs récents:", error);
      setActivityError("Erreur réseau lors du chargement de l'activité récente.");
    } finally {
      if (showLoader) {
        setIsLoadingActivity(false);
      }
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchRecentActivity(true);
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchRecentActivity(true);

    const logsRefreshInterval = setInterval(() => {
      fetchRecentActivity();
    }, 15000);

    return () => {
      clearInterval(logsRefreshInterval);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Tableau de Bord"
          subtitle="Suivez les paiements, accédez aux pages filtrées par statut et consultez les activités récentes"
        />
        <Button
          icon={<RotateCcw size={16} className={isRefreshing ? "animate-spin" : ""} />}
          variant="secondary"
          size="md"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          Actualiser
        </Button>
      </div>

      {/* Statistiques (fusionnees sur la meme page) */}
      <div id="statistiques" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <StatistiquePage embedded />
      </div>



      {/* Recent Activity */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-6 w-1 rounded-full bg-indigo-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Activités récentes
          </h2>
        </div>
        <div className="space-y-4">
          <RecentActivityTable
            logs={recentActivity}
            isLoading={isLoadingActivity}
            error={activityError}
            limit={5}
            showAuthor
            emptyText="Aucune activité récente"
          />

          <div className="flex justify-end">
            <Button variant="ghost" size="sm" link="/journaux-activite">
              Voir tout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
