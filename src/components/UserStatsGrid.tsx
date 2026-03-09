"use client";

import { Shield, User, Users } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import type { AdminUsersStats } from "@/services/adminUsers";

interface UserStatsGridProps {
  stats: AdminUsersStats;
  isLoading?: boolean;
}

const cardClass =
  "rounded-xl border-l-4 border border-gray-100 bg-white p-4 shadow-sm flex items-center justify-between";

export default function UserStatsGrid({ stats, isLoading = false }: UserStatsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((item) => (
          <div key={item} className={`${cardClass} border-l-gray-300`}>
            <div className="space-y-2 w-full">
              <div className="h-3 w-28 rounded bg-gray-200 animate-pulse" />
              <div className="h-8 w-20 rounded bg-gray-200 animate-pulse" />
            </div>
            <div className="h-10 w-10 rounded-lg bg-gray-200 animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <article className={`${cardClass} border-l-blue-500 bg-blue-50`}>
        <div>
          <p className="text-xs font-bold uppercase text-blue-700">Total Comptes</p>
          <AnimatedNumber value={stats.totalUsers} className="text-3xl font-black text-blue-900" />
        </div>
        <div className="rounded-lg bg-white p-2 text-blue-600 shadow-sm">
          <Users size={22} />
        </div>
      </article>

      <article className={`${cardClass} border-l-purple-500 bg-purple-50`}>
        <div>
          <p className="text-xs font-bold uppercase text-purple-600">Gerants (Owners)</p>
          <AnimatedNumber value={stats.ownerCount} className="text-3xl font-black text-purple-900" />
        </div>
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-purple-100 text-purple-700 shadow-sm">
          <User size={18} />
        </div>
      </article>

      <article className={`${cardClass} border-l-orange-500 bg-orange-50`}>
        <div>
          <p className="text-xs font-bold uppercase text-orange-600">Administrateurs</p>
          <AnimatedNumber value={stats.adminCount} className="text-3xl font-black text-orange-900" />
        </div>
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-orange-100 text-orange-700 shadow-sm">
          <Shield size={18} />
        </div>
      </article>
    </div>
  );
}
