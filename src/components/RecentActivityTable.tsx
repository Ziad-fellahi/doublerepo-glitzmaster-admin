"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, User } from "lucide-react";
import type { ActivityLog } from "@/services/logsService";

interface RecentActivityTableProps {
  logs: ActivityLog[];
  isLoading?: boolean;
  error?: string | null;
  limit?: number;
  showAuthor?: boolean;
  emptyText?: string;
}

const getEntityBadgeColor = (entityType: string) => {
  if (entityType === "PAYMENT") return "bg-blue-100 text-blue-700 border border-blue-300";
  if (entityType === "USER") return "bg-violet-100 text-violet-700 border border-violet-300";
  if (entityType === "TICKET") return "bg-yellow-100 text-yellow-700 border border-yellow-300";
  if (entityType === "SCHOOL") return "bg-orange-100 text-orange-700 border border-orange-300";
  return "bg-gray-100 text-gray-700 border border-gray-300";
};

const getDescriptionBadgeColor = (actionType?: string, entityType?: string, desc?: string) => {
  const normalizedDesc = (desc || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (entityType === "TICKET" && normalizedDesc.includes("resolu")) {
    return "bg-green-50 text-green-800 border border-green-200";
  }

  if (actionType === "Suppression") return "bg-red-50 text-red-800 border border-red-200";
  if (actionType === "Modification") return "bg-violet-50 text-violet-800 border border-violet-200";
  if (actionType === "Creation") return "bg-green-50 text-green-800 border border-green-200";
  return "bg-gray-50 text-gray-800 border border-gray-200";
};

const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "A l'instant";
  if (diffMins < 60) return `Il y a ${diffMins} min`;
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  if (diffDays < 7) return `Il y a ${diffDays} j`;

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const toLabel = (entityType: string) => {
  if (entityType === "PAYMENT") return "Paiement";
  if (entityType === "USER") return "Utilisateur";
  if (entityType === "SCHOOL") return "Auto-École";
  if (entityType === "TICKET") return "Ticket";
  return entityType;
};

const getAuthorLabel = (log: ActivityLog) => {
  const authorName = (log.authorName || "").trim();
  if (authorName) return authorName;

  const userName = (log.userName || "").trim();
  if (userName) return userName;

  return "";
};

export default function RecentActivityTable({
  logs,
  isLoading = false,
  error = null,
  limit,
  showAuthor = false,
  emptyText = "Aucune activite recente",
}: RecentActivityTableProps) {
  const items = typeof limit === "number" && limit > 0 ? logs.slice(0, limit) : logs;

  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg">
      <table className="w-full table-fixed">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="w-[15%] px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase">Type</th>
            <th className="w-[60%] px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase">Description</th>
            <th className="w-[25%] px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase">Date</th>
          </tr>
        </thead>

        <tbody>
          {isLoading && (
            <tr>
              <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                Chargement...
              </td>
            </tr>
          )}

          {!isLoading && error && (
            <tr>
              <td colSpan={3} className="px-6 py-8 text-center text-red-600">
                {error}
              </td>
            </tr>
          )}

          {!isLoading && !error && items.length === 0 && (
            <tr>
              <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                {emptyText}
              </td>
            </tr>
          )}

          {!isLoading && !error && items.length > 0 && (
            <AnimatePresence initial={false}>
              {items.map((log) => (
                <motion.tr
                  key={log._id}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getEntityBadgeColor(log.entityType)}`}>
                      {toLabel(log.entityType)}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      <div className={`inline-block px-4 py-2.5 rounded-lg text-sm font-medium ${getDescriptionBadgeColor(log.actionType, log.entityType, log.desc)}`}>
                        {log.desc || "Action effectuee"}
                      </div>

                      {showAuthor && getAuthorLabel(log) && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                          <User size={12} className="text-gray-400" />
                          <span>Par {getAuthorLabel(log)}</span>
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-gray-400" />
                      <span title={new Date(log.createdAt).toLocaleString("fr-FR")}>
                        {formatRelativeTime(log.createdAt)}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          )}
        </tbody>
      </table>
    </div>
  );
}
