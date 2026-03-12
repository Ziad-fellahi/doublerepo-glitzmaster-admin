"use client";

import { useEffect, useMemo, useState } from "react";
import TitleHeader from "../TitleHeader";
import { api, handleUnauthorized } from "@/services/api";
import Cookies from "js-cookie";

interface ContactApiItem {
  _id: string;
  createdAt?: string;
  date?: string;
  prenom?: string;
  nom?: string;
  name?: string;
  fullName?: string;
  schoolName?: string;
  school?: string;
  email?: string;
  mail?: string;
  tel?: string;
  phone?: string;
  telephone?: string;
  sujet?: string;
  message?: string;
  status?: string;
  schoolId?: string | { _id?: string; name?: string };
}

interface ContactRow {
  id: string;
  date: string;
  sender: string;
  clientName: string;
  email: string;
  phone: string;
  sujet: string;
  message: string;
  status: "pending" | "resolved";
}

const normalizeStatus = (value?: string): ContactRow["status"] => {
  const normalized = (value || "").toLowerCase();
  if (normalized === "resolved" || normalized === "résolu") return "resolved";
  return "pending";
};

const formatDate = (value?: string): string => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("fr-FR");
};

export default function ServiceClientsPage() {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingContactId, setUpdatingContactId] = useState<string | null>(null);
  const [animatingContactIds, setAnimatingContactIds] = useState<Set<string>>(new Set());
  const [hoveredContactId, setHoveredContactId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"pending" | "resolved">("pending");

  const getToken = () => {
    const cookieToken = Cookies.get("token")?.trim();
    return cookieToken || localStorage.getItem("access_token")?.trim() || "";
  };

  const fetchContacts = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const token = getToken();
      if (!token) {
        await handleUnauthorized();
        return;
      }

      const result = await api.get<any>("/contact");
      const payload: any = result;
      const source: ContactApiItem[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : [];

      const mappedContacts: ContactRow[] = source.map((contact) => ({
        id: contact._id,
        date: formatDate(contact.createdAt || contact.date),
        sender:
          contact.schoolName ||
          contact.school ||
          contact.fullName ||
          contact.name ||
          (typeof contact.schoolId === "object" ? contact.schoolId?.name : contact.schoolId) ||
          "-",
        clientName: `${contact.prenom || ''} ${contact.nom || ''}`.trim() || contact.email || contact.mail || "-",
        email: contact.email || contact.mail || "-",
        phone: contact.tel || contact.phone || contact.telephone || "-",
        sujet: contact.sujet || "-",
        message: contact.message || "-",
        status: normalizeStatus(contact.status),
      }));

      setContacts(mappedContacts);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur lors du chargement des messages";
      setError(message);
      setContacts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: "pending" | "resolved") => {
    try {
      // Ajoute le contact aux animating pour déclencher l'animation
      setAnimatingContactIds((prev) => new Set([...prev, id]));
      setUpdatingContactId(id);

      const token = getToken();
      if (!token) {
        await handleUnauthorized();
        return;
      }

      const newStatus = currentStatus === "pending" ? "resolved" : "pending";
      const patchUrl = `/contact/${id}/status`;
      
      console.log("🔄 URL de PATCH construite:", patchUrl);
      console.log("🔄 Passage du statut de", currentStatus, "à", newStatus);
      
      // Appel API
      await api.patch(patchUrl, { status: newStatus });

      console.log("✅ PATCH réussi - Mise à jour de l'état local");

      // Met à jour l'état local (le contact sera filtré et disparaîtra de la liste)
      setContacts((previous) =>
        previous.map((contact) =>
          contact.id === id ? { ...contact, status: newStatus } : contact
        )
      );

      // Attendre la fin de l'animation (300ms) avant de retirer du set animating
      // pour que le contact disparaisse de la section actuelle
      setTimeout(() => {
        setAnimatingContactIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }, 300);

      // Dispatch des événements custom pour notifier la sidebar
      window.dispatchEvent(
        new CustomEvent("contactStatusChanged", {
          detail: { id, status: newStatus },
        })
      );
      // Événement pour mettre à jour le badge du nombre de messages en attente
      window.dispatchEvent(new Event("contactUpdated"));
      console.log("📢 Événement 'contactUpdated' dispatché");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur lors de la mise à jour du message";
      setError(message);
      // Retire du set animating en cas d'erreur
      setAnimatingContactIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    } finally {
      setUpdatingContactId(null);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const filteredContacts = useMemo(
    () => contacts.filter((contact) => contact.status === statusFilter),
    [contacts, statusFilter]
  );

  const statusCounts = useMemo(
    () => ({
      pending: contacts.filter((contact) => contact.status === "pending").length,
      resolved: contacts.filter((contact) => contact.status === "resolved").length,
    }),
    [contacts]
  );

  const hasContacts = useMemo(() => filteredContacts.length > 0, [filteredContacts]);

  // Log pour debug : afficher le statut des contacts
  useEffect(() => {
    console.log("📊 État des contacts:", {
      total: contacts.length,
      pending: contacts.filter((c) => c.status === "pending").length,
      resolved: contacts.filter((c) => c.status === "resolved").length,
      filtered: filteredContacts.length,
      animating: Array.from(animatingContactIds),
    });
  }, [contacts, animatingContactIds, filteredContacts]);

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-6">
      <TitleHeader
        title="Service Clients"
        subtitle="Consultez les messages, filtrez par statut et priorite, puis mettez a jour le traitement"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setStatusFilter("pending")}
          className={`rounded-lg border p-3.5 text-left transition-all duration-200 ${
            statusFilter === "pending"
              ? "scale-[1.02] border-yellow-400 bg-gradient-to-br from-yellow-100 to-amber-100 shadow-[0_0_18px_-4px_rgba(234,179,8,0.45)]"
              : "border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50 opacity-90 hover:-translate-y-0.5 hover:shadow-md"
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-yellow-800">
              En attente
            </span>
            <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-yellow-700 shadow-sm">
              {statusCounts.pending}
            </span>
          </div>
          <p className="text-xl font-black text-yellow-900">{statusCounts.pending}</p>
          <p className="mt-0.5 text-[11px] font-medium text-yellow-700">Messages a traiter</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("resolved")}
          className={`rounded-lg border p-3.5 text-left transition-all duration-200 ${
            statusFilter === "resolved"
              ? "scale-[1.02] border-green-400 bg-gradient-to-br from-green-100 to-emerald-100 shadow-[0_0_18px_-4px_rgba(34,197,94,0.45)]"
              : "border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 opacity-90 hover:-translate-y-0.5 hover:shadow-md"
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-green-800">
              Resolus
            </span>
            <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-green-700 shadow-sm">
              {statusCounts.resolved}
            </span>
          </div>
          <p className="text-xl font-black text-green-900">{statusCounts.resolved}</p>
          <p className="mt-0.5 text-[11px] font-medium text-green-700">Messages traites</p>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-md border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="text-sm text-gray-500 py-6">Chargement des messages...</div>
      ) : !hasContacts ? (
        <div className="text-sm text-gray-500 py-6">Aucun message trouvé pour ce filtre.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-xs font-medium">
            <thead className="border-b border-gray-200 bg-gray-50 sticky top-0">
              <tr>
                <th className="w-20 text-left px-2 py-2.5 text-gray-700">Date</th>
                <th className="w-32 text-left px-2 py-2.5 text-gray-700">Client</th>
                <th className="text-left px-2 py-2.5 text-gray-700">Sujet & Message</th>
                <th className="w-28 text-center px-2 py-2.5 text-gray-700">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredContacts.map((contact) => (
                <tr
                  key={contact.id}
                  className={`hover:bg-gray-50 transition-all duration-300 ease-in-out align-top ${
                    animatingContactIds.has(contact.id)
                      ? "opacity-0 -translate-y-2"
                      : "opacity-100 translate-y-0"
                  }`}
                >
                  <td className="w-20 px-2 py-2.5 text-gray-600">{contact.date}</td>
                  <td className="w-32 px-2 py-2.5 text-gray-600 align-top">
                    <div className="space-y-0.5">
                      <div className="truncate font-medium text-gray-900" title={contact.clientName}>
                        {contact.clientName}
                      </div>
                      <div className="truncate text-xs text-gray-500" title={contact.email}>
                        {contact.email}
                      </div>
                      <div className="truncate text-xs text-gray-500" title={contact.phone}>
                        {contact.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2.5 text-gray-700 align-top">
                    <div className="space-y-1">
                      <div className="font-semibold text-gray-900">{contact.sujet}</div>
                      <div className="whitespace-pre-wrap break-words text-gray-600 leading-snug">
                        {contact.message}
                      </div>
                    </div>
                  </td>
                  <td className="w-28 px-2 py-2.5 text-center align-top">
                    <button
                      type="button"
                      onClick={() => toggleStatus(contact.id, contact.status)}
                      disabled={updatingContactId === contact.id}
                      onMouseEnter={() => setHoveredContactId(contact.id)}
                      onMouseLeave={() => setHoveredContactId(null)}
                      className={`inline-flex items-center justify-center cursor-pointer whitespace-nowrap text-sm font-semibold transition-all duration-300 ease-in-out px-2.5 py-1.5 rounded-full shadow-sm ${
                        contact.status === "pending"
                          ? hoveredContactId === contact.id
                            ? "bg-green-600 border border-green-600 text-white shadow-md"
                            : "bg-amber-100 border border-amber-300 text-amber-800"
                          : hoveredContactId === contact.id
                            ? "bg-orange-600 border border-orange-600 text-white shadow-md"
                            : "bg-green-100 border border-green-300 text-green-800"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {contact.status === "pending"
                        ? hoveredContactId === contact.id
                          ? "Résoudre ?"
                          : "En attente"
                        : hoveredContactId === contact.id
                          ? "Réouvrir ?"
                          : "Résolu"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
